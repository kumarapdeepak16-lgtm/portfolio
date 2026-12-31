import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import type { ProfileData } from '../types/portfolio.ts';
import { safeUrl } from '../utils/safeUrl.ts';

interface FooterProps {
  profile: ProfileData;
  onNavigateSection: (sectionId: string) => void;
}

const FOOTER_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'startups', label: 'Startups' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
];

export function Footer({ profile, onNavigateSection }: FooterProps) {
  const linkedinHref = safeUrl(profile.linkedinUrl);
  const githubHref = safeUrl(profile.githubUrl);

  return (
    <footer className="bg-[#050E1C] text-slate-300 no-print">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-lg font-bold tracking-tight text-white">
              {profile.name}
            </p>
            <p className="mt-1.5 text-xs text-slate-400">
              {profile.headline}
            </p>
            <p className="mt-4 text-sm font-medium text-blue-200">
              &ldquo;Engineering Ideas. Building Innovations. Creating Impact.&rdquo;
            </p>
            <div className="mt-6 flex items-center gap-4">
              {linkedinHref ? (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-slate-300 transition-colors hover:border-white/40 hover:text-white"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              ) : null}
              {githubHref ? (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-slate-300 transition-colors hover:border-white/40 hover:text-white"
                >
                  <Github className="h-4 w-4" />
                </a>
              ) : null}
              <a
                href={`mailto:${profile.email}`}
                aria-label="Email"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-slate-300 transition-colors hover:border-white/40 hover:text-white"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Navigation
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection(link.id);
                    }}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Contact
              </p>
              <a
                href={`mailto:${profile.email}`}
                className="mt-3 block break-all text-sm text-white hover:text-blue-200"
              >
                {profile.email}
              </a>
              <p className="mt-2 text-xs text-slate-400">
                {profile.institution}
              </p>
              <p className="text-xs text-slate-400">{profile.location}</p>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-white"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>Back to top</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-slate-400">
          <p>VLSI Design and Technology · Electronics Engineering</p>
        </div>
      </div>
    </footer>
  );
}
