import { useEffect, useState } from 'react';
import {
  ExternalLink,
  FileText,
  Github,
  Maximize2,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { IpRecord, ProjectItem } from '../types/portfolio.ts';
import { getEmbedVideoUrl, safeUrl } from '../utils/safeUrl.ts';
import { MediaPlaceholder } from './MediaPlaceholder.tsx';
import { DocumentLightboxModal, type LightboxDocument } from './DocumentLightboxModal.tsx';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  linkedIp?: IpRecord;
  onClose: () => void;
}

export function ProjectDetailModal({ project, linkedIp, onClose }: ProjectDetailModalProps) {
  const [lightboxDoc, setLightboxDoc] = useState<LightboxDocument | null>(null);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !lightboxDoc) onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, lightboxDoc, onClose]);

  if (!project) return null;

  const githubHref = safeUrl(project.githubUrl);
  const demoHref = safeUrl(project.liveDemoUrl);
  const videoHref = safeUrl(project.demoVideoUrl);
  const embedVideoUrl = getEmbedVideoUrl(project.demoVideoUrl);
  const ipPdfHref = safeUrl(linkedIp?.documentPdfUrl);
  const ipImageSrc = safeUrl(linkedIp?.coverImageUrl);
  const ipRefNumber = linkedIp
    ? linkedIp.kind === 'patent'
      ? linkedIp.patentPublicationNumber
      : linkedIp.copyrightRegistrationNumber
    : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#061325]/60 p-4 sm:p-6 md:p-10"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-4xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 sm:px-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-[#0B1F3A]">{project.code}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#1D4ED8]">{project.statusLabel}</span>
            </div>
            <h2
              id="project-detail-title"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1F3A]"
            >
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close project details"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:border-[#0B1F3A] hover:text-[#0B1F3A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          {/* Cover Visual (only shown when uploaded) */}
          {safeUrl(project.coverImageUrl) ? (
            <MediaPlaceholder
              src={project.coverImageUrl}
              alt={`${project.title} cover image`}
              label={`${project.title} — Cover Media`}
              aspectClass="aspect-[16/8]"
            />
          ) : null}

          {/* External Links Bar */}
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-6">
            {githubHref ? (
              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132C4E]"
              >
                <Github className="h-3.5 w-3.5" />
                <span>View on GitHub</span>
              </a>
            ) : (
              <span className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500">
                <Github className="h-3.5 w-3.5" />
                <span>GitHub link pending</span>
              </span>
            )}

            {demoHref ? (
              <a
                href={demoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#0B1F3A]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Live Demonstration</span>
              </a>
            ) : (
              <span className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Live demo link pending</span>
              </span>
            )}

            {videoHref && !embedVideoUrl ? (
              <a
                href={videoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#1D4ED8] hover:border-[#1D4ED8]"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Watch Demo Video</span>
              </a>
            ) : null}
          </div>

          {/* Overview, Problem & Solution */}
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                01. Project Overview
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{project.overview}</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-5">
                <h3 className="text-xs font-semibold tracking-wider text-[#0B1F3A] uppercase">
                  02. Problem Statement
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {project.problemStatement}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-5">
                <h3 className="text-xs font-semibold tracking-wider text-[#0B1F3A] uppercase">
                  03. Proposed Solution
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {project.proposedSolution}
                </p>
              </div>
            </div>
          </div>

          {/* Technical Architecture */}
          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
              04. Technical Architecture
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {project.technicalArchitecture}
            </p>
            {safeUrl(project.architectureDiagramUrl) ? (
              <div className="mt-4">
                <MediaPlaceholder
                  src={project.architectureDiagramUrl}
                  alt={`${project.title} architecture diagram`}
                  label="System Architecture Diagram"
                  aspectClass="aspect-[16/7]"
                  variant="diagram"
                  imgClassName="object-contain bg-white"
                />
              </div>
            ) : null}
          </div>

          {/* Technologies & Development Process */}
          <div className="grid gap-8 border-t border-slate-200 pt-6 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                05. Technologies Used
              </h3>
              <ul className="mt-3 divide-y divide-slate-100 text-sm text-slate-800">
                {project.technologies.map((tech) => (
                  <li key={tech} className="py-2 font-medium">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                06. Development Process
              </h3>
              <ol className="mt-3 space-y-2.5 text-sm text-slate-700">
                {project.developmentProcess.map((step, idx) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums pt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Project Gallery / Screenshots (only shown when uploaded) */}
          {project.screenshots.length > 0 ? (
            <div className="border-t border-slate-200 pt-6">
              <h3 className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                07. Project Screenshots &amp; Gallery
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {project.screenshots.map((shot) => (
                  <figure key={shot.id} className="space-y-2">
                    <MediaPlaceholder
                      src={shot.url}
                      alt={shot.caption || `${project.title} screenshot`}
                      label="Screenshot"
                      aspectClass="aspect-[16/10]"
                    />
                    {shot.caption ? (
                      <figcaption className="text-xs text-slate-500">{shot.caption}</figcaption>
                    ) : null}
                  </figure>
                ))}
              </div>
            </div>
          ) : null}

          {/* Embedded Demo Video if YouTube/Vimeo */}
          {embedVideoUrl ? (
            <div className="border-t border-slate-200 pt-6">
              <h3 className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                08. Demonstration Video
              </h3>
              <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 aspect-video bg-slate-900">
                <iframe
                  src={embedVideoUrl}
                  title={`${project.title} demonstration video`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </div>
          ) : null}

          {/* Intellectual Property Connection */}
          {linkedIp ? (
            <div className="rounded-lg border border-slate-200 bg-[#F6F7FA] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1A4ED8]">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>
                    Intellectual Property Connection · {linkedIp.code} ({linkedIp.statusLabel})
                  </span>
                  {ipRefNumber ? (
                    <span className="font-mono text-[#071324]">{ipRefNumber}</span>
                  ) : null}
                </div>
                <div className="flex items-center gap-3">
                  {ipImageSrc ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxDoc({
                          title: linkedIp.officialTitle || linkedIp.title,
                          subtitle:
                            linkedIp.kind === 'copyright'
                              ? 'Copyright Office, Government of India'
                              : linkedIp.statusLabel,
                          category: `${linkedIp.code} · ${linkedIp.statusLabel}`,
                          imageUrl: ipImageSrc,
                          metaLines: [
                            ipRefNumber ? `Cert No.: ${ipRefNumber}` : '',
                            linkedIp.publicationDate ? `Filed: ${linkedIp.publicationDate}` : '',
                            linkedIp.grantDate ? `Date of ROC: ${linkedIp.grantDate}` : '',
                          ].filter(Boolean),
                          verificationUrl: linkedIp.verificationUrl,
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071324] transition-colors hover:text-[#1A4ED8]"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>View Certificate</span>
                    </button>
                  ) : null}
                  {ipPdfHref ? (
                    <a
                      href={ipPdfHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071324] hover:text-[#1A4ED8]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>View Filing PDF</span>
                    </a>
                  ) : null}
                </div>
              </div>

              <div className={`mt-3 grid gap-5 ${ipImageSrc ? 'sm:grid-cols-12 sm:items-start' : ''}`}>
                <div className={ipImageSrc ? 'sm:col-span-8' : ''}>
                  <p className="font-display text-base font-bold text-[#071324]">
                    {linkedIp.officialTitle || linkedIp.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {linkedIp.summary}
                  </p>

                  {(linkedIp.publicationDate || linkedIp.grantDate || ipRefNumber) ? (
                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200 pt-3 text-xs sm:grid-cols-3">
                      {ipRefNumber ? (
                        <div>
                          <dt className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">
                            {linkedIp.kind === 'copyright' ? 'Certificate No.' : 'Publication No.'}
                          </dt>
                          <dd className="mt-0.5 font-mono font-semibold text-[#071324]">
                            {ipRefNumber}
                          </dd>
                        </div>
                      ) : null}
                      {linkedIp.publicationDate ? (
                        <div>
                          <dt className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">
                            Filing Date
                          </dt>
                          <dd className="mt-0.5 font-mono text-slate-800">
                            {linkedIp.publicationDate}
                          </dd>
                        </div>
                      ) : null}
                      {linkedIp.grantDate ? (
                        <div>
                          <dt className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">
                            Date of ROC
                          </dt>
                          <dd className="mt-0.5 font-mono text-slate-800">{linkedIp.grantDate}</dd>
                        </div>
                      ) : null}
                    </dl>
                  ) : null}

                  {linkedIp.inventorDetails ? (
                    <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                      <strong className="font-semibold text-slate-700">Authors / Inventors:</strong>{' '}
                      {linkedIp.inventorDetails}
                    </p>
                  ) : null}
                </div>

                {ipImageSrc ? (
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxDoc({
                        title: linkedIp.officialTitle || linkedIp.title,
                        subtitle: 'Copyright Office, Government of India',
                        category: `${linkedIp.code} · ${linkedIp.statusLabel}`,
                        imageUrl: ipImageSrc,
                        metaLines: [
                          ipRefNumber ? `Cert No.: ${ipRefNumber}` : '',
                          linkedIp.publicationDate ? `Filed: ${linkedIp.publicationDate}` : '',
                          linkedIp.grantDate ? `Date of ROC: ${linkedIp.grantDate}` : '',
                        ].filter(Boolean),
                        verificationUrl: linkedIp.verificationUrl,
                      })
                    }
                    className="group relative overflow-hidden rounded border border-slate-300 bg-white p-1.5 text-left transition-colors hover:border-[#071324] sm:col-span-4"
                    aria-label="Open full-size copyright certificate"
                  >
                    <img
                      src={ipImageSrc}
                      alt={`${linkedIp.title} official certificate`}
                      referrerPolicy="no-referrer"
                      className="max-h-48 w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <span className="mt-1.5 flex items-center justify-center gap-1 border-t border-slate-100 pt-1.5 text-[10px] font-semibold text-[#071324]">
                      <Maximize2 className="h-3 w-3" />
                      <span>Inspect Certificate</span>
                    </span>
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Status & Disclosure Note */}
          {project.disclaimerNote ? (
            <p className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <strong className="font-semibold text-slate-800">Status Note:</strong>{' '}
              {project.disclaimerNote}
            </p>
          ) : null}
        </div>
      </div>

      <DocumentLightboxModal documentItem={lightboxDoc} onClose={() => setLightboxDoc(null)} />
    </div>
  );
}
