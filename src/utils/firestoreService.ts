import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_PORTFOLIO } from '../data/defaultPortfolio.ts';
import { db, handleFirestoreError, OperationType } from '../firebase.ts';
import type { ContactInquiry, PortfolioData } from '../types/portfolio.ts';

const PUBLIC_PATH = 'portfolio_public';
const DRAFT_PATH = 'portfolio_drafts';
const INQUIRIES_PATH = 'contact_inquiries';

function normalizeTimestamp(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function hydratePortfolio(raw: Record<string, unknown>): PortfolioData {
  const profile = (raw.profile || {}) as Partial<PortfolioData['profile']>;
  return {
    profile: { ...DEFAULT_PORTFOLIO.profile, ...profile },
    programmingSkills: Array.isArray(raw.programmingSkills)
      ? (raw.programmingSkills as PortfolioData['programmingSkills'])
      : DEFAULT_PORTFOLIO.programmingSkills,
    industryDomains: Array.isArray(raw.industryDomains)
      ? (raw.industryDomains as PortfolioData['industryDomains'])
      : DEFAULT_PORTFOLIO.industryDomains,
    ipRecords: Array.isArray(raw.ipRecords)
      ? (raw.ipRecords as PortfolioData['ipRecords'])
      : DEFAULT_PORTFOLIO.ipRecords,
    projects: Array.isArray(raw.projects)
      ? (raw.projects as PortfolioData['projects'])
      : DEFAULT_PORTFOLIO.projects,
    certifications: Array.isArray(raw.certifications)
      ? (raw.certifications as PortfolioData['certifications'])
      : DEFAULT_PORTFOLIO.certifications,
    achievements: Array.isArray(raw.achievements)
      ? (raw.achievements as PortfolioData['achievements'])
      : DEFAULT_PORTFOLIO.achievements,
    updatedAt: normalizeTimestamp(raw.updatedAt),
  };
}

function filterPublished(data: PortfolioData): PortfolioData {
  return {
    ...data,
    programmingSkills: data.programmingSkills.filter((s) => s.published),
    ipRecords: data.ipRecords.filter((i) => i.published),
    projects: data.projects.filter((p) => p.published),
    certifications: data.certifications.filter((c) => c.published),
    achievements: data.achievements.filter((a) => a.published),
  };
}

function clampStr(v: string, maxLen: number): string {
  return String(v ?? '').trim().slice(0, maxLen);
}

/**
 * Loads the published portfolio snapshot for public visitors.
 * Returns null if no document has been published to Firestore yet.
 */
export async function loadPublicPortfolioFromFirestore(): Promise<PortfolioData | null> {
  try {
    const snap = await getDoc(doc(db, PUBLIC_PATH, 'main'));
    if (!snap.exists()) return null;
    return filterPublished(hydratePortfolio(snap.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${PUBLIC_PATH}/main`);
  }
}

/**
 * Checks whether the signed-in user has an /admins/{uid} role marker.
 */
export async function checkAdminMarker(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

/**
 * Loads the full editable CMS portfolio document (including drafts) for verified admins.
 */
export async function loadAdminPortfolioFromFirestore(): Promise<PortfolioData> {
  try {
    const draftSnap = await getDoc(doc(db, DRAFT_PATH, 'main'));
    if (draftSnap.exists()) {
      return hydratePortfolio(draftSnap.data());
    }
    const pubSnap = await getDoc(doc(db, PUBLIC_PATH, 'main'));
    if (pubSnap.exists()) {
      return hydratePortfolio(pubSnap.data());
    }
    return structuredClone(DEFAULT_PORTFOLIO);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${DRAFT_PATH}/main`);
  }
}

/**
 * Atomically saves both the full admin draft and the filtered published snapshot to Firestore.
 */
export async function savePortfolioToFirestore(
  portfolio: PortfolioData,
  uid: string,
): Promise<PortfolioData> {
  const sanitizedFull: PortfolioData = {
    ...portfolio,
    profile: {
      ...portfolio.profile,
      name: clampStr(portfolio.profile.name, 120) || DEFAULT_PORTFOLIO.profile.name,
      email: clampStr(portfolio.profile.email, 200),
    },
    programmingSkills: portfolio.programmingSkills.slice(0, 60),
    industryDomains: portfolio.industryDomains.slice(0, 20),
    ipRecords: portfolio.ipRecords.slice(0, 50),
    projects: portfolio.projects.slice(0, 80),
    certifications: portfolio.certifications.slice(0, 60),
    achievements: portfolio.achievements.slice(0, 100),
    updatedAt: new Date().toISOString(),
  };

  const publishedOnly = filterPublished(sanitizedFull);

  const buildPayload = (data: PortfolioData) => ({
    profile: data.profile,
    programmingSkills: data.programmingSkills,
    industryDomains: data.industryDomains,
    ipRecords: data.ipRecords,
    projects: data.projects,
    certifications: data.certifications,
    achievements: data.achievements,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, DRAFT_PATH, 'main'), buildPayload(sanitizedFull));
    batch.set(doc(db, PUBLIC_PATH, 'main'), buildPayload(publishedOnly));
    await batch.commit();
    return sanitizedFull;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${DRAFT_PATH}/main`);
  }
}

/**
 * Saves a validated public contact form inquiry into Firestore (private admin-read collection).
 */
export async function submitContactInquiryToFirestore(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ id: string; message: string }> {
  const name = clampStr(payload.name, 120);
  const email = clampStr(payload.email, 200);
  const subject = clampStr(payload.subject, 200);
  const message = clampStr(payload.message, 4000);

  if (name.length < 2) throw new Error('Please provide your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new Error('Please provide a valid email address.');
  }
  if (subject.length < 3) throw new Error('Please provide a brief subject line.');
  if (message.length < 10) throw new Error('Please enter a message of at least 10 characters.');

  const ref = doc(collection(db, INQUIRIES_PATH));
  try {
    await setDoc(ref, {
      name,
      email,
      subject,
      message,
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return {
      id: ref.id,
      message:
        'Your inquiry has been saved securely to the Firebase portfolio inbox. For direct email delivery, you may also email kumarapdeepak16@gmail.com.',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${INQUIRIES_PATH}/${ref.id}`);
  }
}

/**
 * Loads up to 100 contact inquiries for verified admin review.
 * Sorted descending client-side to avoid requiring custom composite indexes.
 */
export async function loadInquiriesFromFirestore(): Promise<ContactInquiry[]> {
  try {
    const q = query(
      collection(db, INQUIRIES_PATH),
      where('status', 'in', ['new', 'read', 'archived']),
      limit(100),
    );
    const snap = await getDocs(q);
    const items: ContactInquiry[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        subject: String(data.subject || ''),
        message: String(data.message || ''),
        status:
          data.status === 'read' || data.status === 'archived' ? data.status : 'new',
        createdAt: normalizeTimestamp(data.createdAt),
      };
    });
    return items.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, INQUIRIES_PATH);
  }
}

export async function updateInquiryStatusInFirestore(
  id: string,
  status: ContactInquiry['status'],
): Promise<void> {
  try {
    await updateDoc(doc(db, INQUIRIES_PATH, id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${INQUIRIES_PATH}/${id}`);
  }
}

export async function deleteInquiryFromFirestore(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, INQUIRIES_PATH, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${INQUIRIES_PATH}/${id}`);
  }
}
