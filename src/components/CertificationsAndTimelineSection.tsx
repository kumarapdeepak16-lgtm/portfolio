import { useMemo, useState } from 'react';
import { Award, Download, ExternalLink, Maximize2 } from 'lucide-react';
import type { AchievementItem, CertificationItem } from '../types/portfolio.ts';
import { safeUrl } from '../utils/safeUrl.ts';
import { DocumentLightboxModal, type LightboxDocument } from './DocumentLightboxModal.tsx';

interface CertificationsAndTimelineSectionProps {
  certifications: CertificationItem[];
  achievements: AchievementItem[];
}

const PREFERRED_DOMAIN_ORDER = [
  'VLSI & Semiconductor',
  'Linux & Systems',
  'AI & Data Science',
  'Professional Exposure',
];

export function CertificationsAndTimelineSection({
  certifications,
  achievements,
}: CertificationsAndTimelineSectionProps) {
  const [selectedDomain, setSelectedDomain] = useState<string>('All');
  const [lightboxDoc, setLightboxDoc] = useState<LightboxDocument | null>(null);

  const domains = useMemo(() => {
    const unique = Array.from(
      new Set(certifications.map((c) => c.domain?.trim() || 'General')),
    );
    unique.sort((a, b) => {
      const ia = PREFERRED_DOMAIN_ORDER.indexOf(a);
      const ib = PREFERRED_DOMAIN_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    return ['All', ...unique];
  }, [certifications]);

  const filteredCerts = useMemo(() => {
    if (selectedDomain === 'All') return certifications;
    return certifications.filter((c) => (c.domain?.trim() || 'General') === selectedDomain);
  }, [certifications, selectedDomain]);

  const openCertificateLightbox = (cert: CertificationItem) => {
    const validImg = safeUrl(cert.imageUrl);
    if (!validImg) return;
    const metaLines: string[] = [];
    if (cert.credentialId) metaLines.push(`ID: ${cert.credentialId}`);
    if (cert.dateLabel) metaLines.push(`Date: ${cert.dateLabel}`);
    if (cert.credentialMeta) metaLines.push(cert.credentialMeta);

    setLightboxDoc({
      title: cert.title,
      subtitle: cert.issuingOrganization,
      category: cert.domain || cert.kind,
      imageUrl: validImg,
      metaLines,
      verificationUrl: cert.verificationUrl,
    });
  };

  return (
    <section id="certifications" className="border-b border-slate-200 bg-[#F6F7FA] py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Heading & Domain Filter Tabs */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#1A4ED8] uppercase">
              04 · Credentials &amp; Training
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#071324]">
              Certifications &amp; Internships
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Verified coursework, virtual internships, and conference exposure grouped by
              engineering discipline. Select any credential preview to inspect the full certificate.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter certifications by field"
            className="flex flex-wrap items-center gap-1 rounded-md border border-slate-200 bg-white p-1"
          >
            {domains.map((domain) => {
              const active = selectedDomain === domain;
              const count =
                domain === 'All'
                  ? certifications.length
                  : certifications.filter((c) => (c.domain?.trim() || 'General') === domain).length;
              return (
                <button
                  key={domain}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedDomain(domain)}
                  className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#071324] text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#071324]'
                  }`}
                >
                  {domain} <span className="font-mono text-[10px] opacity-70 tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Certifications Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCerts.map((cert) => {
            const imgHref = safeUrl(cert.imageUrl);
            const pdfHref = safeUrl(cert.pdfUrl);
            const verifyHref = safeUrl(cert.verificationUrl);
            return (
              <article
                key={cert.id}
                className="dossier-card flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                {imgHref ? (
                  <button
                    type="button"
                    onClick={() => openCertificateLightbox(cert)}
                    aria-label={`Inspect ${cert.title} certificate`}
                    className="group relative aspect-[16/11] w-full overflow-hidden border-b border-slate-200 bg-[#F6F7FA] p-3 text-left"
                  >
                    <img
                      src={imgHref}
                      alt={`${cert.title} certificate`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded bg-[#071324]/88 px-2 py-1 text-[10px] font-medium text-white opacity-90 transition-opacity group-hover:opacity-100">
                      <Maximize2 className="h-3 w-3" />
                      <span>View</span>
                    </span>
                  </button>
                ) : null}

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-medium text-[#1A4ED8]">
                      {cert.domain || cert.kind}
                    </span>
                    {cert.dateLabel ? (
                      <span className="font-mono text-slate-500 tabular-nums">{cert.dateLabel}</span>
                    ) : null}
                  </div>

                  <h3 className="mt-2.5 font-display text-base font-bold leading-snug text-[#071324]">
                    {cert.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-700">
                    {cert.issuingOrganization}
                  </p>

                  {cert.credentialId ? (
                    <p className="mt-2 font-mono text-[11px] text-slate-500 tabular-nums">
                      Ref: {cert.credentialId}
                    </p>
                  ) : null}

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {cert.description}
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <div className="flex flex-wrap items-center gap-3">
                        {imgHref ? (
                          <button
                            type="button"
                            onClick={() => openCertificateLightbox(cert)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071324] transition-colors hover:text-[#1A4ED8]"
                          >
                            <Maximize2 className="h-3.5 w-3.5" />
                            <span>Inspect Certificate</span>
                          </button>
                        ) : pdfHref ? (
                          <a
                            href={pdfHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071324] hover:text-[#1A4ED8]"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Download PDF</span>
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">{cert.kind}</span>
                        )}
                      </div>

                      {verifyHref ? (
                        <a
                          href={verifyHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A4ED8] transition-colors hover:text-[#071324]"
                        >
                          <span>Verify</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Achievements Timeline */}
        <div className="mt-20 border-t border-slate-200 pt-16">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#1A4ED8] uppercase">
                Recognition Record
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#071324] sm:text-3xl">
                Achievements Timeline
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Consolidates registered intellectual property, verified certifications, virtual
                internships, and ongoing technical milestones.
              </p>
            </div>

            <div className="lg:col-span-8">
              <ol className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white px-6">
                {achievements.map((item, idx) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-2 py-5 sm:flex-row sm:items-start sm:gap-6"
                  >
                    <div className="flex shrink-0 items-center gap-2.5 sm:w-36">
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-[#1A4ED8]">
                        {item.category}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#071324]">
                          <Award className="h-3.5 w-3.5 shrink-0 text-[#071324]" />
                          <span>{item.title}</span>
                        </h3>
                        {item.dateLabel ? (
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {item.dateLabel}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        {item.organization}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      <DocumentLightboxModal documentItem={lightboxDoc} onClose={() => setLightboxDoc(null)} />
    </section>
  );
}
