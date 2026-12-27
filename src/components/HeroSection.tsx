import { ArrowDown, ArrowUpRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import type { ProfileData } from '../types/portfolio.ts';
import { safeUrl } from '../utils/safeUrl.ts';

interface HeroSectionProps {
  profile: ProfileData;
  publishedPatentCount: number;
  copyrightCount: number;
  completedProjectCount: number;
  startupProjectCount: number;
  onNavigateSection: (sectionId: string) => void;
  onOpenResume: () => void;
}

export function HeroSection({
  profile,
  publishedPatentCount,
  copyrightCount,
  completedProjectCount,
  startupProjectCount,
  onNavigateSection,
  onOpenResume,
}: HeroSectionProps) {
  const linkedinHref = safeUrl(profile.linkedinUrl);
  const githubHref = safeUrl(profile.githubUrl);
  const photoSrc = safeUrl(profile.profilePhotoUrl);
  const coverSrc = safeUrl(profile.coverPhotoUrl);

  const metrics = [
    {
      value: String(publishedPatentCount).padStart(2, '0'),
      label: 'Published Patents',
      detail: 'Distinct from granted patents',
    },
    {
      value: String(copyrightCount).padStart(2, '0'),
      label: 'Copyright Grant',
      detail: 'Software & audit workflow',
    },
    {
      value: String(completedProjectCount).padStart(2, '0'),
      label: 'Completed & IP Projects',
      detail: 'Hardware, AI & product design',
    },
    {
      value: String(startupProjectCount).padStart(2, '0'),
      label: 'Ongoing Ventures & Research',
      detail: 'Active development pipeline',
    },
  ];

  return (
    <section
      id="home"
      className="relative border-b border-slate-200 bg-white"
    >
      {/* Optional subtle cover photograph backdrop if uploaded */}
      {coverSrc ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden opacity-10">
          <img
            src={coverSrc}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white" />
        </div>
      ) : null}

      <div className="relative mx-auto max-w-6xl px-5 pt-7 pb-10 sm:px-8 lg:pt-10 lg:pb-12">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
              {profile.degree} · {profile.specialization}
            </p>

            <h1 className="mt-3 max-w-xl font-display text-[clamp(1.95rem,3.6vw,3.1rem)] font-bold leading-[1.12] tracking-tight text-[#0B1F3A]">
              {profile.heroTagline}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <p className="text-base font-semibold text-slate-900">{profile.name}</p>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <p className="text-sm text-slate-600">{profile.headline}</p>
            </div>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600">
              {profile.heroDescription}
            </p>

            {/* Primary Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateSection('projects')}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#0B1F3A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#132C4E] whitespace-nowrap"
              >
                Explore My Projects
              </button>
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-[#0B1F3A] transition-colors hover:border-[#0B1F3A] hover:bg-slate-50 whitespace-nowrap"
              >
                View Resume
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('contact')}
                className="inline-flex min-h-[42px] items-center justify-center px-2.5 py-2 text-sm font-semibold text-[#1D4ED8] transition-colors hover:text-[#0B1F3A] underline underline-offset-4 whitespace-nowrap"
              >
                Contact Me
              </button>
            </div>

            {/* Social & Resume Row */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-slate-200 pt-5 text-sm text-slate-600">
              {linkedinHref ? (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors hover:text-[#1D4ED8]"
                >
                  <Linkedin className="h-4 w-4" />
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
              {githubHref ? (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors hover:text-[#1D4ED8]"
                >
                  <Github className="h-4 w-4" />
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors hover:text-[#1D4ED8]"
              >
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </a>
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-1.5 font-medium text-[#0B1F3A] transition-colors hover:text-[#1D4ED8]"
              >
                <Download className="h-4 w-4" />
                <span>Download Resume</span>
              </button>
            </div>
          </div>

          {/* Right Portrait Column */}
          <div className="flex flex-col lg:col-span-5">
            <div className="relative h-full min-h-[340px] max-h-[460px] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              {photoSrc ? (
                <img
                  src={photoSrc}
                  alt={`Portrait of ${profile.name}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-[50%_20%]"
                />
              ) : (
                <div className="blueprint-grid flex h-full w-full items-center justify-center p-8 text-center">
                  <p className="text-sm font-medium text-slate-500">
                    Upload profile photograph in Admin Dashboard
                  </p>
                </div>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>{profile.institution}</span>
              <span>{profile.location}</span>
            </div>
          </div>
        </div>

        {/* Full-Width Verified Summary Row Below Split */}
        <div className="mt-9 grid grid-cols-2 gap-6 border-t border-slate-200 pt-7 sm:mt-10 lg:grid-cols-4">
          {metrics.map((metric) => (
            <div key={metric.label}>
              <p className="font-mono text-2xl font-semibold tracking-tight text-[#0B1F3A] tabular-nums sm:text-3xl">
                {metric.value}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{metric.label}</p>
              <p className="mt-0.5 text-xs text-slate-500">{metric.detail}</p>
            </div>
          ))}
        </div>

        {/* Subtle Scroll Indicator */}
        <div className="mt-8 hidden justify-start lg:flex">
          <button
            type="button"
            onClick={() => onNavigateSection('about')}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition-colors hover:text-[#0B1F3A]"
          >
            <ArrowDown className="h-3.5 w-3.5" />
            <span>Scroll to biography &amp; engineering profile</span>
          </button>
        </div>
      </div>
    </section>
  );
}
