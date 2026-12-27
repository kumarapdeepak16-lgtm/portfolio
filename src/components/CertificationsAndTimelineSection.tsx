import { Award, Download, ExternalLink } from 'lucide-react';
import type { AchievementItem, CertificationItem } from '../types/portfolio.ts';
import { safeUrl } from '../utils/safeUrl.ts';

interface CertificationsAndTimelineSectionProps {
  certifications: CertificationItem[];
  achievements: AchievementItem[];
}

export function CertificationsAndTimelineSection({
  certifications,
  achievements,
}: CertificationsAndTimelineSectionProps) {
  return (
    <section id="certifications" className="border-b border-slate-200 bg-[#F8FAFC] py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Certifications Grid */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
            Certifications &amp; Professional Exposure
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A]">
            Credentials &amp; Conference Participation
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            Verified trainings and professional exposure. Dates, PDF certificates, and verification
            URLs can be managed directly in the Admin Dashboard.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {certifications.map((cert) => {
            const pdfHref = safeUrl(cert.pdfUrl);
            const verifyHref = safeUrl(cert.verificationUrl);
            return (
              <article
                key={cert.id}
                className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-[#1D4ED8]">{cert.kind}</span>
                    <span aria-hidden="true">·</span>
                    <span>{cert.dateLabel || 'Date editable in Admin'}</span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#0B1F3A]">
                    {cert.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-700">
                    Issued by {cert.issuingOrganization}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {cert.description}
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4">
                      {pdfHref ? (
                        <a
                          href={pdfHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] hover:text-[#1D4ED8]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download PDF</span>
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">PDF pending upload</span>
                      )}
                      {verifyHref ? (
                        <a
                          href={verifyHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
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
              <p className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                Recognition Record
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
                Achievements Timeline
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Consolidates verified patents, copyright grants, certifications, technical
                development milestones, and editable future bootcamps or hackathons.
              </p>
            </div>

            <div className="lg:col-span-8">
              <ol className="divide-y divide-slate-200 border-t border-b border-slate-200 bg-white rounded-lg border px-6">
                {achievements.map((item, idx) => (
                  <li key={item.id} className="flex flex-col gap-2 py-5 sm:flex-row sm:items-start sm:gap-6">
                    <div className="flex shrink-0 items-center gap-2 sm:w-36">
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-semibold text-[#1D4ED8]">
                        {item.category}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#0B1F3A]">
                          <Award className="h-3.5 w-3.5 shrink-0 text-[#0B1F3A]" />
                          <span>{item.title}</span>
                        </h3>
                        {item.dateLabel ? (
                          <span className="font-mono text-xs text-slate-500 tabular-nums">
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
    </section>
  );
}
