import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { IpRecord, ProjectItem } from '../types/portfolio.ts';
import { safeUrl } from '../utils/safeUrl.ts';

interface ProjectsAndVenturesSectionProps {
  projects: ProjectItem[];
  ipRecords: IpRecord[];
  onSelectProject: (project: ProjectItem) => void;
}

function ProjectCard({
  project,
  linkedIp,
  onSelect,
}: {
  project: ProjectItem;
  linkedIp?: IpRecord;
  onSelect: () => void;
}) {
  const coverSrc = safeUrl(project.coverImageUrl);
  const ipRefNumber = linkedIp
    ? linkedIp.kind === 'patent'
      ? linkedIp.patentPublicationNumber
      : linkedIp.copyrightRegistrationNumber
    : '';

  return (
    <article
      className="dossier-card group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
    >
      {coverSrc ? (
        <div
          onClick={onSelect}
          className="cursor-pointer overflow-hidden border-b border-slate-200 bg-slate-50 aspect-[16/9]"
        >
          <img
            src={coverSrc}
            alt={`${project.title} cover`}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold text-[#071324]">{project.code}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-600">{project.statusLabel}</span>
          </div>
        </div>

        <h3 className="mt-2.5 font-display text-xl font-bold tracking-tight text-[#071324]">
          <button
            type="button"
            onClick={onSelect}
            className="text-left transition-colors hover:text-[#1A4ED8]"
          >
            {project.title}
          </button>
        </h3>

        {linkedIp ? (
          <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#1A4ED8]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>
              {linkedIp.statusLabel} ({linkedIp.kind === 'patent' ? 'Patent' : 'Copyright'})
            </span>
            {ipRefNumber ? (
              <span className="font-mono text-[11px] font-medium text-[#071324]">
                · {ipRefNumber}
              </span>
            ) : null}
          </p>
        ) : null}

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          {project.shortSummary}
        </p>

        {project.highlights.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-700">
            {project.highlights.slice(0, 4).map((item) => (
              <li key={item} className="flex items-baseline gap-2">
                <span className="font-mono text-[10px] text-slate-400" aria-hidden="true">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <span className="font-mono text-[11px] text-slate-500 truncate">
              {linkedIp
                ? linkedIp.coverImageUrl
                  ? `${linkedIp.code} · Certificate Attached`
                  : `${linkedIp.code} · ${linkedIp.statusLabel}`
                : project.technologies.slice(0, 2).join(' · ')}
            </span>
            <button
              type="button"
              onClick={onSelect}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071324] transition-colors hover:text-[#1A4ED8] whitespace-nowrap shrink-0"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectsAndVenturesSection({
  projects,
  ipRecords,
  onSelectProject,
}: ProjectsAndVenturesSectionProps) {
  const completedProjects = projects.filter((p) => p.category === 'completed');
  const startupProjects = projects.filter((p) => p.category === 'startup');
  const ipById = new Map(ipRecords.map((ip) => [ip.id, ip]));

  return (
    <>
      {/* Completed Projects Section */}
      <section id="projects" className="border-b border-slate-200 bg-[#F6F7FA] py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#1A4ED8] uppercase">
              03 · Engineering Portfolio
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#071324]">
              Completed &amp; IP-Backed Projects
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Select any project to review its problem statement, proposed solution, technologies,
              patent or copyright registration status, and attached certificates.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {completedProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                linkedIp={project.ipReferenceId ? ipById.get(project.ipReferenceId) : undefined}
                onSelect={() => onSelectProject(project)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Startup Projects & Ongoing Innovations */}
      <section id="startups" className="border-b border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#1A4ED8] uppercase">
              Startup Initiatives &amp; Research
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#071324]">
              Building the Next Generation of Technology
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Active engineering ventures and ongoing R&amp;D concepts spanning AI operating systems,
              land restoration software, semiconductor education, and renewable marine monitoring.
              All items accurately reflect their current development status.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {startupProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                linkedIp={project.ipReferenceId ? ipById.get(project.ipReferenceId) : undefined}
                onSelect={() => onSelectProject(project)}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
