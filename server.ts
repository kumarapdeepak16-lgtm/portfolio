import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { DEFAULT_PORTFOLIO } from './src/data/defaultPortfolio.ts';
import type { PortfolioData, ContactInquiry } from './src/types/portfolio.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const PORTFOLIO_FILE = path.resolve(DATA_DIR, 'portfolio.json');
const ADMIN_FILE = path.resolve(DATA_DIR, 'admin.json');
const INQUIRIES_FILE = path.resolve(DATA_DIR, 'inquiries.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Session signing key held strictly in memory if SESSION_SECRET env var is unset
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const revokedTokenIds = new Set<string>();

// Simple sliding-window rate limiter per IP + bucket
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(req: Request, bucket: string, maxRequests: number, windowMs: number): boolean {
  const ip = (req.ip || req.socket.remoteAddress || 'unknown').toString();
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function readPortfolio(): PortfolioData {
  try {
    if (fs.existsSync(PORTFOLIO_FILE)) {
      const raw = fs.readFileSync(PORTFOLIO_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PortfolioData>;
      if (parsed && parsed.profile && Array.isArray(parsed.projects) && Array.isArray(parsed.ipRecords)) {
        return {
          profile: { ...DEFAULT_PORTFOLIO.profile, ...parsed.profile },
          programmingSkills: Array.isArray(parsed.programmingSkills)
            ? parsed.programmingSkills
            : DEFAULT_PORTFOLIO.programmingSkills,
          industryDomains: Array.isArray(parsed.industryDomains)
            ? parsed.industryDomains
            : DEFAULT_PORTFOLIO.industryDomains,
          ipRecords: parsed.ipRecords,
          projects: parsed.projects,
          certifications: Array.isArray(parsed.certifications)
            ? parsed.certifications
            : DEFAULT_PORTFOLIO.certifications,
          achievements: Array.isArray(parsed.achievements)
            ? parsed.achievements
            : DEFAULT_PORTFOLIO.achievements,
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : DEFAULT_PORTFOLIO.updatedAt,
        };
      }
    }
  } catch (err) {
    console.error('Failed to read portfolio store; falling back to defaults:', err);
  }
  return structuredClone(DEFAULT_PORTFOLIO);
}

function readInquiries(): ContactInquiry[] {
  try {
    if (fs.existsSync(INQUIRIES_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(INQUIRIES_FILE, 'utf8'));
      if (Array.isArray(parsed)) return parsed as ContactInquiry[];
    }
  } catch (err) {
    console.error('Failed to read inquiries store:', err);
  }
  return [];
}

interface AdminRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

function getEnvPasscode(): string {
  const val = process.env.ADMIN_PASSCODE;
  return typeof val === 'string' ? val.trim() : '';
}

function readAdminRecord(): AdminRecord | null {
  try {
    if (fs.existsSync(ADMIN_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8')) as Partial<AdminRecord>;
      if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
        return {
          salt: parsed.salt,
          hash: parsed.hash,
          createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
        };
      }
    }
  } catch (err) {
    console.error('Failed to read admin config:', err);
  }
  return null;
}

function verifyPasscode(candidate: string): boolean {
  const envPass = getEnvPasscode();
  if (envPass) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const record = readAdminRecord();
  if (!record) return false;
  try {
    const derived = crypto.scryptSync(candidate, record.salt, 64);
    const stored = Buffer.from(record.hash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

function createToken(): string {
  const payload = {
    role: 'admin',
    jti: crypto.randomUUID(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): { jti: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      jti?: string;
      exp?: number;
    };
    if (decoded.role !== 'admin' || typeof decoded.jti !== 'string' || typeof decoded.exp !== 'number') {
      return null;
    }
    if (Date.now() > decoded.exp || revokedTokenIds.has(decoded.jti)) {
      return null;
    }
    return { jti: decoded.jti, exp: decoded.exp };
  } catch {
    return null;
  }
}

const FIREBASE_PROJECT_ID = (() => {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
      return typeof cfg.projectId === 'string' ? cfg.projectId : '';
    }
  } catch {
    return '';
  }
  return '';
})();
const ADMIN_EMAIL = 'kumarapdeepak16@gmail.com';
let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getGoogleCerts(): Promise<Record<string, string>> {
  if (cachedCerts && Date.now() < cachedCerts.expiresAt) {
    return cachedCerts.certs;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
  );
  if (!resp.ok) {
    throw new Error('Unable to fetch Google token verification certificates.');
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 60 * 60 * 1000;
  cachedCerts = { certs, expiresAt: Date.now() + maxAgeMs };
  return certs;
}

async function verifyFirebaseIdToken(idToken: string): Promise<boolean> {
  if (!FIREBASE_PROJECT_ID) return false;
  const parts = idToken.split('.');
  if (parts.length !== 3) return false;
  const [headerB64, payloadB64, sigB64] = parts;
  try {
    const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') return false;
    const certs = await getGoogleCerts();
    const pem = certs[header.kid];
    if (!pem) return false;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    const validSig = verifier.verify(pem, Buffer.from(sigB64, 'base64url'));
    if (!validSig) return false;

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      aud?: string;
      iss?: string;
      exp?: number;
      iat?: number;
      sub?: string;
      email?: string;
      email_verified?: boolean;
    };
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.aud !== FIREBASE_PROJECT_ID) return false;
    if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) return false;
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return false;
    if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) return false;
    if (typeof payload.sub !== 'string' || !payload.sub) return false;
    if (payload.email !== ADMIN_EMAIL || payload.email_verified !== true) return false;
    return true;
  } catch {
    return false;
  }
}

function extractBearer(req: Request): string {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in to the Admin Dashboard.' });
    return;
  }
  if (verifyToken(token)) {
    next();
    return;
  }
  void verifyFirebaseIdToken(token).then((ok) => {
    if (ok) {
      next();
    } else {
      res.status(401).json({ error: 'Authentication required. Please sign in with your verified admin account.' });
    }
  });
}

function sanitizePublicUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length > 2000) return '';
  if (trimmed.startsWith('/api/media/') || trimmed.startsWith('/assets/')) {
    if (trimmed.includes('..')) return '';
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeString(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const DEFAULT_NOTIFY_EMAIL = 'kumarapdeepak16@gmail.com';

function getNotifyConfig() {
  const recipient = stripHeaderBreaks(
    (process.env.NOTIFY_EMAIL || DEFAULT_NOTIFY_EMAIL).trim() || DEFAULT_NOTIFY_EMAIL,
  );
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const rawPort = Number(process.env.SMTP_PORT || 465);
  const port = Number.isFinite(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 465;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const from = stripHeaderBreaks((process.env.SMTP_FROM || user || recipient).trim());
  const configured = Boolean(host && user && pass);
  return { recipient, host, port, user, pass, from, configured };
}

async function sendInquiryNotificationEmail(inquiry: {
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}): Promise<{ emailed: boolean; recipient: string; reason?: string }> {
  const cfg = getNotifyConfig();
  if (!cfg.configured) {
    return { emailed: false, recipient: cfg.recipient, reason: 'smtp_not_configured' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    });

    const safeSubject = stripHeaderBreaks(inquiry.subject);
    const safeName = stripHeaderBreaks(inquiry.name);
    const safeReplyTo = stripHeaderBreaks(inquiry.email);

    const textBody = [
      'New portfolio contact inquiry received:',
      '',
      `Name: ${inquiry.name}`,
      `Email: ${inquiry.email}`,
      `Subject: ${inquiry.subject}`,
      `Submitted: ${inquiry.createdAt}`,
      '',
      'Message:',
      inquiry.message,
    ].join('\n');

    const htmlBody = [
      '<div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.6; max-width: 640px;">',
      '<h2 style="margin: 0 0 12px; color: #071324;">New Portfolio Contact Inquiry</h2>',
      '<table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 14px;">',
      `<tr><td style="padding: 6px 0; font-weight: 600; width: 100px;">Name</td><td style="padding: 6px 0;">${escapeHtml(inquiry.name)}</td></tr>`,
      `<tr><td style="padding: 6px 0; font-weight: 600;">Email</td><td style="padding: 6px 0;"><a href="mailto:${escapeHtml(safeReplyTo)}">${escapeHtml(inquiry.email)}</a></td></tr>`,
      `<tr><td style="padding: 6px 0; font-weight: 600;">Subject</td><td style="padding: 6px 0;">${escapeHtml(inquiry.subject)}</td></tr>`,
      `<tr><td style="padding: 6px 0; font-weight: 600;">Submitted</td><td style="padding: 6px 0;">${escapeHtml(inquiry.createdAt)}</td></tr>`,
      '</table>',
      '<div style="border-top: 1px solid #e2e8f0; padding-top: 12px; font-size: 14px; white-space: pre-wrap;">',
      escapeHtml(inquiry.message),
      '</div>',
      '</div>',
    ].join('');

    await transporter.sendMail({
      from: `"Portfolio Inquiry" <${cfg.from}>`,
      to: cfg.recipient,
      replyTo: safeReplyTo,
      subject: `[Portfolio Query] ${safeSubject} — ${safeName}`,
      text: textBody,
      html: htmlBody,
    });

    return { emailed: true, recipient: cfg.recipient };
  } catch (err) {
    console.error('Failed to send inquiry notification email:', err instanceof Error ? err.message : 'SMTP error');
    return { emailed: false, recipient: cfg.recipient, reason: 'smtp_send_failed' };
  }
}

function sanitizeStringArray(raw: unknown, maxItems = 40, maxLen = 240): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizePortfolio(input: unknown): PortfolioData | null {
  if (!input || typeof input !== 'object') return null;
  const src = input as Partial<PortfolioData>;
  if (!src.profile || typeof src.profile !== 'object') return null;
  const p = src.profile;

  const profile: PortfolioData['profile'] = {
    name: sanitizeString(p.name, 120) || DEFAULT_PORTFOLIO.profile.name,
    headline: sanitizeString(p.headline, 240),
    heroTagline: sanitizeString(p.heroTagline, 240),
    heroDescription: sanitizeString(p.heroDescription, 600),
    aboutParagraphs: sanitizeStringArray(p.aboutParagraphs, 10, 1200),
    degree: sanitizeString(p.degree, 160),
    specialization: sanitizeString(p.specialization, 160),
    institution: sanitizeString(p.institution, 240),
    location: sanitizeString(p.location, 160),
    academicStatus: sanitizeString(p.academicStatus, 160),
    email: sanitizeString(p.email, 200),
    linkedinUrl: sanitizePublicUrl(p.linkedinUrl),
    githubHandle: sanitizeString(p.githubHandle, 120),
    githubUrl: sanitizePublicUrl(p.githubUrl),
    profilePhotoUrl: sanitizePublicUrl(p.profilePhotoUrl),
    coverPhotoUrl: sanitizePublicUrl(p.coverPhotoUrl),
    technicalResumePdfUrl: sanitizePublicUrl(p.technicalResumePdfUrl),
    founderResumePdfUrl: sanitizePublicUrl(p.founderResumePdfUrl),
    technicalResumeSummary: sanitizeString(p.technicalResumeSummary, 1000),
    founderResumeSummary: sanitizeString(p.founderResumeSummary, 1000),
  };

  const programmingSkills = Array.isArray(src.programmingSkills)
    ? src.programmingSkills.slice(0, 60).map((s) => ({
        id: sanitizeString(s?.id, 80) || crypto.randomUUID(),
        name: sanitizeString(s?.name, 80),
        domainTag: sanitizeString(s?.domainTag, 80),
        description: sanitizeString(s?.description, 400),
        proficiencyLabel: sanitizeString(s?.proficiencyLabel, 80),
        relatedProjects: sanitizeStringArray(s?.relatedProjects, 12, 120),
        published: Boolean(s?.published),
      }))
    : DEFAULT_PORTFOLIO.programmingSkills;

  const industryDomains = Array.isArray(src.industryDomains)
    ? src.industryDomains.slice(0, 20).map((d) => ({
        id: sanitizeString(d?.id, 80) || crypto.randomUUID(),
        code: sanitizeString(d?.code, 12),
        title: sanitizeString(d?.title, 160),
        description: sanitizeString(d?.description, 400),
        groups: Array.isArray(d?.groups)
          ? d.groups.slice(0, 12).map((g) => ({
              label: sanitizeString(g?.label, 120),
              items: sanitizeStringArray(g?.items, 25, 160),
            }))
          : [],
      }))
    : DEFAULT_PORTFOLIO.industryDomains;

  const ipRecords = Array.isArray(src.ipRecords)
    ? src.ipRecords.slice(0, 50).map((ip) => ({
        id: sanitizeString(ip?.id, 80) || crypto.randomUUID(),
        code: sanitizeString(ip?.code, 40),
        kind: (ip?.kind === 'copyright' ? 'copyright' : 'patent') as 'patent' | 'copyright',
        statusLabel: (
          ip?.statusLabel === 'Granted Patent' || ip?.statusLabel === 'Copyright Granted'
            ? ip.statusLabel
            : 'Published Patent'
        ) as 'Published Patent' | 'Granted Patent' | 'Copyright Granted',
        title: sanitizeString(ip?.title, 200),
        officialTitle: sanitizeString(ip?.officialTitle, 240),
        summary: sanitizeString(ip?.summary, 1200),
        highlights: sanitizeStringArray(ip?.highlights, 15, 200),
        patentPublicationNumber: sanitizeString(ip?.patentPublicationNumber, 120),
        inventorDetails: sanitizeString(ip?.inventorDetails, 400),
        publicationDate: sanitizeString(ip?.publicationDate, 80),
        copyrightRegistrationNumber: sanitizeString(ip?.copyrightRegistrationNumber, 120),
        grantDate: sanitizeString(ip?.grantDate, 80),
        coverImageUrl: sanitizePublicUrl(ip?.coverImageUrl),
        documentPdfUrl: sanitizePublicUrl(ip?.documentPdfUrl),
        verificationUrl: sanitizePublicUrl(ip?.verificationUrl),
        disclaimerNote: sanitizeString(ip?.disclaimerNote, 400),
        published: Boolean(ip?.published),
      }))
    : DEFAULT_PORTFOLIO.ipRecords;

  const projects = Array.isArray(src.projects)
    ? src.projects.slice(0, 80).map((proj) => {
        const title = sanitizeString(proj?.title, 200) || 'Untitled Project';
        const rawSlug = sanitizeString(proj?.slug, 120) || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        return {
          id: sanitizeString(proj?.id, 80) || crypto.randomUUID(),
          slug: rawSlug || crypto.randomUUID().slice(0, 8),
          category: (proj?.category === 'startup' ? 'startup' : 'completed') as 'completed' | 'startup',
          code: sanitizeString(proj?.code, 40),
          title,
          statusLabel: sanitizeString(proj?.statusLabel, 100),
          shortSummary: sanitizeString(proj?.shortSummary, 500),
          overview: sanitizeString(proj?.overview, 2000),
          problemStatement: sanitizeString(proj?.problemStatement, 2000),
          proposedSolution: sanitizeString(proj?.proposedSolution, 2000),
          technicalArchitecture: sanitizeString(proj?.technicalArchitecture, 2000),
          technologies: sanitizeStringArray(proj?.technologies, 25, 80),
          highlights: sanitizeStringArray(proj?.highlights, 15, 200),
          developmentProcess: sanitizeStringArray(proj?.developmentProcess, 15, 240),
          ipReferenceId: sanitizeString(proj?.ipReferenceId, 80),
          coverImageUrl: sanitizePublicUrl(proj?.coverImageUrl),
          screenshots: Array.isArray(proj?.screenshots)
            ? proj.screenshots
                .slice(0, 20)
                .map((shot) => ({
                  id: sanitizeString(shot?.id, 80) || crypto.randomUUID(),
                  url: sanitizePublicUrl(shot?.url),
                  caption: sanitizeString(shot?.caption, 200),
                }))
                .filter((shot) => Boolean(shot.url))
            : [],
          architectureDiagramUrl: sanitizePublicUrl(proj?.architectureDiagramUrl),
          demoVideoUrl: sanitizePublicUrl(proj?.demoVideoUrl),
          githubUrl: sanitizePublicUrl(proj?.githubUrl),
          liveDemoUrl: sanitizePublicUrl(proj?.liveDemoUrl),
          disclaimerNote: sanitizeString(proj?.disclaimerNote, 400),
          published: Boolean(proj?.published),
        };
      })
    : DEFAULT_PORTFOLIO.projects;

  const allowedCertKinds = new Set([
    'Certification',
    'Virtual Internship',
    'Conference Participation',
    'Workshop',
    'Bootcamp',
  ]);
  const certifications = Array.isArray(src.certifications)
    ? src.certifications.slice(0, 60).map((c) => ({
        id: sanitizeString(c?.id, 80) || crypto.randomUUID(),
        title: sanitizeString(c?.title, 200),
        issuingOrganization: sanitizeString(c?.issuingOrganization, 200),
        dateLabel: sanitizeString(c?.dateLabel, 80),
        kind: (allowedCertKinds.has(String(c?.kind)) ? c.kind : 'Certification') as PortfolioData['certifications'][number]['kind'],
        description: sanitizeString(c?.description, 800),
        credentialNote: sanitizeString(c?.credentialNote, 300),
        imageUrl: sanitizePublicUrl(c?.imageUrl),
        pdfUrl: sanitizePublicUrl(c?.pdfUrl),
        verificationUrl: sanitizePublicUrl(c?.verificationUrl),
        published: Boolean(c?.published),
      }))
    : DEFAULT_PORTFOLIO.certifications;

  const allowedAchCats = new Set([
    'Patent',
    'Copyright',
    'Certification',
    'Conference',
    'Project',
    'Hackathon',
    'Bootcamp',
    'Recognition',
  ]);
  const achievements = Array.isArray(src.achievements)
    ? src.achievements.slice(0, 100).map((a) => ({
        id: sanitizeString(a?.id, 80) || crypto.randomUUID(),
        category: (allowedAchCats.has(String(a?.category)) ? a.category : 'Recognition') as PortfolioData['achievements'][number]['category'],
        title: sanitizeString(a?.title, 200),
        organization: sanitizeString(a?.organization, 200),
        dateLabel: sanitizeString(a?.dateLabel, 80),
        description: sanitizeString(a?.description, 800),
        published: Boolean(a?.published),
      }))
    : DEFAULT_PORTFOLIO.achievements;

  return {
    profile,
    programmingSkills,
    industryDomains,
    ipRecords,
    projects,
    certifications,
    achievements,
    updatedAt: new Date().toISOString(),
  };
}

function detectFileType(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // PNG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // WebP
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  // GIF
  const header6 = buf.toString('ascii', 0, 6);
  if (header6 === 'GIF87a' || header6 === 'GIF89a') {
    return { ext: '.gif', mime: 'image/gif' };
  }
  // PDF
  if (buf.toString('ascii', 0, 5) === '%PDF-') {
    return { ext: '.pdf', mime: 'application/pdf' };
  }
  return null;
}

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
};

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers compatible with iframe preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public portfolio read (published items only)
  app.get('/api/portfolio', (_req, res) => {
    const data = readPortfolio();
    const publicData: PortfolioData = {
      ...data,
      programmingSkills: data.programmingSkills.filter((s) => s.published),
      ipRecords: data.ipRecords.filter((i) => i.published),
      projects: data.projects.filter((p) => p.published),
      certifications: data.certifications.filter((c) => c.published),
      achievements: data.achievements.filter((a) => a.published),
    };
    res.json(publicData);
  });

  // Serve uploaded media safely with strict path confinement
  app.get('/api/media/:filename', (req, res) => {
    const rawName = String(req.params.filename || '');
    if (!/^[a-f0-9-]{36}\.(jpg|png|webp|gif|pdf)$/i.test(rawName)) {
      res.status(400).json({ error: 'Invalid media identifier.' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Forbidden.' });
      return;
    }
    if (!fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Media file not found.' });
      return;
    }
    const ext = path.extname(rawName).toLowerCase();
    const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    if (ext === '.pdf') {
      res.setHeader('Content-Disposition', `inline; filename="${rawName}"`);
    }
    res.sendFile(resolved);
  });

  // Contact form submission (persisted to server inbox + forwards to NOTIFY_EMAIL when SMTP is configured)
  app.post('/api/contact', express.json({ limit: '64kb' }), async (req, res) => {
    if (!checkRateLimit(req, 'contact', 10, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a few minutes before trying again.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const name = sanitizeString(body.name, 120);
    const email = sanitizeString(body.email, 200);
    const subject = sanitizeString(body.subject, 200);
    const message = sanitizeString(body.message, 4000);

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!subject || subject.length < 3) {
      res.status(400).json({ error: 'Please provide a concise subject line.' });
      return;
    }
    if (!message || message.length < 10) {
      res.status(400).json({ error: 'Please enter a message of at least 10 characters.' });
      return;
    }

    const inquiries = readInquiries();
    const entry: ContactInquiry = {
      id: crypto.randomUUID(),
      name,
      email,
      subject,
      message,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    inquiries.unshift(entry);
    writeJsonAtomic(INQUIRIES_FILE, inquiries.slice(0, 500));

    const mailResult = await sendInquiryNotificationEmail({
      name,
      email,
      subject,
      message,
      createdAt: entry.createdAt,
    });

    res.status(201).json({
      ok: true,
      id: entry.id,
      emailed: mailResult.emailed,
      recipient: mailResult.recipient,
      message: mailResult.emailed
        ? `Your inquiry has been saved and emailed to ${mailResult.recipient}.`
        : `Your inquiry has been saved to the portfolio inbox for ${mailResult.recipient}. Automatic email forwarding requires SMTP credentials in server settings.`,
    });
  });

  // Notify owner email for inquiries saved directly to Firestore
  // Always delivers strictly to server-configured NOTIFY_EMAIL (never accepts recipient from client).
  app.post('/api/contact/notify', express.json({ limit: '64kb' }), async (req, res) => {
    if (!checkRateLimit(req, 'contact-notify', 10, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a few minutes before trying again.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const name = sanitizeString(body.name, 120);
    const email = sanitizeString(body.email, 200);
    const subject = sanitizeString(body.subject, 200);
    const message = sanitizeString(body.message, 4000);

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!subject || subject.length < 3) {
      res.status(400).json({ error: 'Please provide a concise subject line.' });
      return;
    }
    if (!message || message.length < 10) {
      res.status(400).json({ error: 'Please enter a message of at least 10 characters.' });
      return;
    }

    const result = await sendInquiryNotificationEmail({
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
    });
    res.json({
      ok: true,
      emailed: result.emailed,
      recipient: result.recipient,
      reason: result.reason,
    });
  });

  // Admin auth status
  app.get('/api/admin/status', (req, res) => {
    const envConfigured = Boolean(getEnvPasscode());
    const localClaimed = Boolean(readAdminRecord());
    const token = extractBearer(req);
    const authenticated = Boolean(token && verifyToken(token));
    res.json({
      configured: envConfigured || localClaimed,
      needsBootstrap: !envConfigured && !localClaimed,
      source: envConfigured ? 'env' : localClaimed ? 'claimed' : 'none',
      authenticated,
    });
  });

  // One-time first-run admin setup when ADMIN_PASSCODE is unset
  app.post('/api/admin/bootstrap', express.json({ limit: '8kb' }), (req, res) => {
    if (!checkRateLimit(req, 'bootstrap', 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many setup attempts. Please wait and try again.' });
      return;
    }
    if (getEnvPasscode() || readAdminRecord()) {
      res.status(403).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({ error: 'Choose an admin passcode between 8 and 128 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
    const record: AdminRecord = { salt, hash, createdAt: new Date().toISOString() };
    try {
      // Atomic exclusive create prevents race conditions on one-time setup
      fs.writeFileSync(ADMIN_FILE, JSON.stringify(record, null, 2), { encoding: 'utf8', flag: 'wx' });
    } catch {
      res.status(403).json({ error: 'Admin passcode has already been claimed.' });
      return;
    }
    const token = createToken();
    res.status(201).json({ ok: true, token, expiresInMs: TOKEN_TTL_MS });
  });

  // Admin login
  app.post('/api/admin/login', express.json({ limit: '8kb' }), (req, res) => {
    if (!checkRateLimit(req, 'login', 12, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes and try again.' });
      return;
    }
    if (!getEnvPasscode() && !readAdminRecord()) {
      res.status(409).json({ error: 'Admin passcode has not been configured yet.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (!passcode || !verifyPasscode(passcode)) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }
    const token = createToken();
    res.json({ ok: true, token, expiresInMs: TOKEN_TTL_MS });
  });

  // Admin logout
  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearer(req);
    const verified = token ? verifyToken(token) : null;
    if (verified) {
      revokedTokenIds.add(verified.jti);
    }
    res.json({ ok: true });
  });

  // Admin full portfolio read (includes unpublished drafts)
  app.get('/api/admin/portfolio', requireAdmin, (_req, res) => {
    res.json(readPortfolio());
  });

  // Admin portfolio update
  app.put('/api/admin/portfolio', requireAdmin, express.json({ limit: '4mb' }), (req, res) => {
    const sanitized = sanitizePortfolio(req.body);
    if (!sanitized) {
      res.status(400).json({ error: 'Invalid portfolio payload.' });
      return;
    }
    writeJsonAtomic(PORTFOLIO_FILE, sanitized);
    res.json({ ok: true, portfolio: sanitized });
  });

  // Admin file upload (images + PDFs validated via magic bytes)
  app.post('/api/admin/upload', requireAdmin, express.json({ limit: '15mb' }), (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const dataBase64 = typeof body.dataBase64 === 'string' ? body.dataBase64 : '';
    if (!dataBase64) {
      res.status(400).json({ error: 'Missing file payload.' });
      return;
    }
    const cleaned = dataBase64.includes(',') ? dataBase64.split(',').pop() || '' : dataBase64;
    let buffer: Buffer;
    try {
      buffer = Buffer.from(cleaned, 'base64');
    } catch {
      res.status(400).json({ error: 'Invalid base64 encoding.' });
      return;
    }
    const MAX_BYTES = 10 * 1024 * 1024;
    if (buffer.length === 0 || buffer.length > MAX_BYTES) {
      res.status(400).json({ error: 'File must be between 1 byte and 10 MB.' });
      return;
    }
    const detected = detectFileType(buffer);
    if (!detected) {
      res.status(400).json({
        error: 'Unsupported file format. Please upload PNG, JPEG, WebP, GIF images or PDF documents.',
      });
      return;
    }
    const filename = `${crypto.randomUUID()}${detected.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Invalid upload path.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({
      ok: true,
      filename,
      url: `/api/media/${filename}`,
      mimeType: detected.mime,
      sizeBytes: buffer.length,
    });
  });

  // Admin delete uploaded media
  app.delete('/api/admin/media/:filename', requireAdmin, (req, res) => {
    const rawName = String(req.params.filename || '');
    if (!/^[a-f0-9-]{36}\.(jpg|png|webp|gif|pdf)$/i.test(rawName)) {
      res.status(400).json({ error: 'Invalid media identifier.' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Forbidden.' });
      return;
    }
    if (fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
    res.json({ ok: true });
  });

  // Admin contact inquiries inbox
  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    res.json({ inquiries: readInquiries() });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, express.json({ limit: '4kb' }), (req, res) => {
    const id = String(req.params.id || '');
    const status = (req.body as { status?: string })?.status;
    if (!['new', 'read', 'archived'].includes(String(status))) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const inquiries = readInquiries();
    const target = inquiries.find((item) => item.id === id);
    if (!target) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    target.status = status as ContactInquiry['status'];
    writeJsonAtomic(INQUIRIES_FILE, inquiries);
    res.json({ ok: true, inquiry: target });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '');
    const inquiries = readInquiries();
    const next = inquiries.filter((item) => item.id !== id);
    writeJsonAtomic(INQUIRIES_FILE, next);
    res.json({ ok: true });
  });

  // Unknown API routes return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Frontend middleware / static serving
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
