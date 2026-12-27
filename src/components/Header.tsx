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
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLink('home');
          }}
          className="font-display text-base font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0"
        >
          {name}
        </a>

        {/* Zone 2: Clean 5-link desktop navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {DESKTOP_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLink(item.id);
              }}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-[#0B1F3A] whitespace-nowrap shrink-0"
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
            className="hidden md:inline-flex items-center justify-center rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132C4E] whitespace-nowrap shrink-0"
          >
            Contact Me
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#0B1F3A] md:hidden"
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
