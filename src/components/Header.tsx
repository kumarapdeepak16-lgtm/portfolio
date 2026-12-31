import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  name: string;
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

const DESKTOP_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'startups', label: 'Ventures' },
  { id: 'certifications', label: 'Certifications' },
];

const MOBILE_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'startups', label: 'Startups' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
];

export function Header({ name, onNavigateSection, onOpenAdmin }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md no-print">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark with minimal geometric die mark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLink('home');
          }}
          className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-[#071324] whitespace-nowrap shrink-0"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] border border-[#071324] bg-[#071324] text-white"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.4">
              <rect x="4.5" y="4.5" width="7" height="7" rx="0.8" />
              <line x1="8" y1="1.5" x2="8" y2="4.5" />
              <line x1="8" y1="11.5" x2="8" y2="14.5" />
              <line x1="1.5" y1="8" x2="4.5" y2="8" />
              <line x1="11.5" y1="8" x2="14.5" y2="8" />
            </svg>
          </span>
          <span>{name}</span>
        </a>

        {/* Zone 2: Clean 5-link desktop navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {DESKTOP_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLink(item.id);
              }}
              className="nav-underline text-sm font-medium text-slate-600 transition-colors hover:text-[#071324] whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('contact')}
            className="hidden md:inline-flex items-center justify-center rounded-md bg-[#071324] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#11243E] whitespace-nowrap shrink-0"
          >
            Contact Me
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#071324] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-5 py-4 md:hidden"
        >
          <div className="flex flex-col divide-y divide-slate-100">
            {MOBILE_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.id);
                }}
                className="flex min-h-[44px] items-center text-sm font-medium text-slate-700 hover:text-[#0B1F3A]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="flex min-h-[44px] items-center text-left text-sm font-medium text-[#1D4ED8]"
            >
              Admin Dashboard
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
