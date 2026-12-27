import { useEffect, useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio.ts';
import { safeUrl } from '../utils/safeUrl.ts';

interface ResumeModalProps {
  open: boolean;
  initialTrack: 'technical' | 'founder';
  portfolio: PortfolioData;
  onClose: () => void;
}

export function ResumeModal({ open, initialTrack, portfolio, onClose }: ResumeModalProps) {
  const [track, setTrack] = useState<'technical' | 'founder'>(initialTrack);

  useEffect(() => {
    setTrack(initialTrack);
  }, [initialTrack, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const { profile, programmingSkills, industryDomains, ipRecords, projects, certifications } =
    portfolio;
  const activePdfUrl = safeUrl(
    track === 'technical' ? profile.technicalResumePdfUrl : profile.founderResumePdfUrl,
  );
  const completedProjects = projects.filter((p) => p.category === 'completed' && p.published);
  const startupProjects = projects.filter((p) => p.category === 'startup' && p.published);
  const visibleIps = ipRecords.filter((i) => i.published);
  const visibleCerts = certifications.filter((c) => c.published);
  const visibleSkills = programmingSkills.filter((s) => s.published);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
      className="print-modal fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#061325]/60 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="print-card my-auto w-full max-w-4xl rounded-lg border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toolbar (hidden when printing) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-4 no-print">
          <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setTrack('technical')}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                track === 'technical'
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              Technical Engineering
            </button>
            <button
              type="button"
              onClick={() => setTrack('founder')}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                track === 'founder'
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              Founder &amp; Innovation
            </button>
          </div>

          <div className="flex items-center gap-2">
            {activePdfUrl ? (
              <a
                href={activePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:border-[#0B1F3A]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Uploaded PDF</span>
              </a>
            ) : null}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0B1F3A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#132C4E]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              aria-label="Close resume preview"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:text-[#0B1F3A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="space-y-6 p-8 sm:p-10 text-slate-800">
          <div className="border-b-2 border-[#0B1F3A] pb-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A]">
              {profile.name}
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-700">{profile.headline}</p>
            <p className="mt-2 text-xs text-slate-600">
              {profile.email} · github.com/{profile.githubHandle} · {profile.location}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              {track === 'technical' ? 'Engineering Summary' : 'Founder & Innovation Profile'}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {track === 'technical'
                ? profile.technicalResumeSummary
                : profile.founderResumeSummary}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">Education</h3>
            <div className="mt-2 text-sm">
              <p className="font-semibold text-[#0B1F3A]">
                {profile.degree} — {profile.specialization}
              </p>
              <p className="text-xs text-slate-600">
                {profile.institution}, {profile.location} · {profile.academicStatus}
              </p>
            </div>
          </div>

          {track === 'technical' ? (
            <div>
              <h3 className="text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
                Technical Skills
              </h3>
              <p className="mt-2 text-sm text-slate-700">
                <span className="font-semibold text-slate-900">Languages &amp; HDL: </span>
                {visibleSkills.map((s) => s.name).join(', ')}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {industryDomains.map((d) => (
                  <div key={d.id} className="text-xs">
                    <p className="font-semibold text-[#0B1F3A]">{d.title}</p>
                    <p className="mt-0.5 text-slate-600">
                      {d.groups
                        .flatMap((g) => g.items)
                        .slice(0, 8)
                        .join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              Intellectual Property (Verified Summary)
            </h3>
            <ul className="mt-2 space-y-2 text-sm">
              {visibleIps.map((ip) => (
                <li key={ip.id} className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                  <span>
                    <strong className="text-[#0B1F3A]">{ip.officialTitle || ip.title}</strong> —{' '}
                    <span className="text-xs text-slate-600">{ip.statusLabel}</span>
                  </span>
                  {ip.patentPublicationNumber || ip.copyrightRegistrationNumber ? (
                    <span className="font-mono text-xs text-slate-500">
                      {ip.patentPublicationNumber || ip.copyrightRegistrationNumber}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              {track === 'technical'
                ? 'Selected Engineering Projects'
                : 'Startup Initiatives & Ongoing Research'}
            </h3>
            <div className="mt-2 space-y-3">
              {(track === 'technical'
                ? [...completedProjects, ...startupProjects.slice(0, 2)]
                : [...startupProjects, ...completedProjects.slice(0, 2)]
              ).map((proj) => (
                <div key={proj.id} className="text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#0B1F3A]">{proj.title}</p>
                    <span className="text-xs text-slate-500">{proj.statusLabel}</span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {proj.shortSummary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              Certifications &amp; Exposure
            </h3>
            <ul className="mt-2 space-y-1 text-sm text-slate-700">
              {visibleCerts.map((c) => (
                <li key={c.id}>
                  <strong className="text-[#0B1F3A]">{c.title}</strong> · {c.issuingOrganization}
                  {c.dateLabel ? ` (${c.dateLabel})` : ''}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
