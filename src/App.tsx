import { useEffect, useState } from 'react';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio.ts';
import type { PortfolioData, ProjectItem } from './types/portfolio.ts';
import { loadPublicPortfolioFromFirestore } from './utils/firestoreService.ts';
import { Header } from './components/Header.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { AboutAndSkillsSection } from './components/AboutAndSkillsSection.tsx';
import { ProjectsAndVenturesSection } from './components/ProjectsAndVenturesSection.tsx';
import { CertificationsAndTimelineSection } from './components/CertificationsAndTimelineSection.tsx';
import { ResumeAndContactSection } from './components/ResumeAndContactSection.tsx';
import { Footer } from './components/Footer.tsx';
import { ProjectDetailModal } from './components/ProjectDetailModal.tsx';
import { ResumeModal } from './components/ResumeModal.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [view, setView] = useState<'public' | 'admin'>(() =>
    window.location.pathname === '/admin' ? 'admin' : 'public',
  );
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [resumeModal, setResumeModal] = useState<{ open: boolean; track: 'technical' | 'founder' }>({
    open: false,
    track: 'technical',
  });

  // Load published portfolio snapshot from Firestore (falls back to bundled defaults if not yet published)
  useEffect(() => {
    let active = true;
    loadPublicPortfolioFromFirestore()
      .then((data) => {
        if (!active) return;
        const resolved = data || DEFAULT_PORTFOLIO;
        if (data) setPortfolio(data);
        const match = window.location.pathname.match(/^\/projects\/([^/]+)$/);
        if (match) {
          const found = resolved.projects.find((p) => p.slug === decodeURIComponent(match[1]));
          if (found) setSelectedProject(found);
        }
      })
      .catch(() => {
        // Keep bundled DEFAULT_PORTFOLIO if Firestore is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname;
      if (path === '/admin') {
        setView('admin');
        setSelectedProject(null);
        return;
      }
      setView('public');
      const match = path.match(/^\/projects\/([^/]+)$/);
      if (match) {
        const found = portfolio.projects.find((p) => p.slug === decodeURIComponent(match[1]));
        setSelectedProject(found || null);
      } else {
        setSelectedProject(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [portfolio.projects]);

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const exitAdmin = () => {
    window.history.pushState({}, '', '/');
    setView('public');
    loadPublicPortfolioFromFirestore()
      .then((data) => {
        if (data) setPortfolio(data);
      })
      .catch(() => {});
  };

  const openProject = (project: ProjectItem) => {
    setSelectedProject(project);
    window.history.pushState({}, '', `/projects/${encodeURIComponent(project.slug)}`);
  };

  const closeProject = () => {
    setSelectedProject(null);
    if (window.location.pathname.startsWith('/projects/')) {
      window.history.pushState({}, '', '/');
    }
  };

  const handleNavigateSection = (sectionId: string) => {
    if (view !== 'public') {
      window.history.pushState({}, '', '/');
      setView('public');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (view === 'admin') {
    return (
      <AdminDashboard
        onExit={exitAdmin}
        onPortfolioSaved={(next) => {
          setPortfolio({
            ...next,
            programmingSkills: next.programmingSkills.filter((s) => s.published),
            ipRecords: next.ipRecords.filter((i) => i.published),
            projects: next.projects.filter((p) => p.published),
            certifications: next.certifications.filter((c) => c.published),
            achievements: next.achievements.filter((a) => a.published),
          });
        }}
      />
    );
  }

  const publishedPatentCount = portfolio.ipRecords.filter(
    (ip) => ip.kind === 'patent' && ip.statusLabel === 'Published Patent',
  ).length;
  const copyrightCount = portfolio.ipRecords.filter((ip) => ip.kind === 'copyright').length;
  const completedProjectCount = portfolio.projects.filter((p) => p.category === 'completed').length;
  const startupProjectCount = portfolio.projects.filter((p) => p.category === 'startup').length;
  const linkedIp = selectedProject?.ipReferenceId
    ? portfolio.ipRecords.find((i) => i.id === selectedProject.ipReferenceId)
    : undefined;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Header
        name={portfolio.profile.name}
        onNavigateSection={handleNavigateSection}
        onOpenAdmin={openAdmin}
      />

      <main className="no-print">
        <HeroSection
          profile={portfolio.profile}
          publishedPatentCount={publishedPatentCount}
          copyrightCount={copyrightCount}
          completedProjectCount={completedProjectCount}
          startupProjectCount={startupProjectCount}
          onNavigateSection={handleNavigateSection}
          onOpenResume={() => setResumeModal({ open: true, track: 'technical' })}
        />

        <AboutAndSkillsSection
          profile={portfolio.profile}
          programmingSkills={portfolio.programmingSkills}
          industryDomains={portfolio.industryDomains}
        />

        <ProjectsAndVenturesSection
          projects={portfolio.projects}
          ipRecords={portfolio.ipRecords}
          onSelectProject={openProject}
        />

        <CertificationsAndTimelineSection
          certifications={portfolio.certifications}
          achievements={portfolio.achievements}
        />

        <ResumeAndContactSection
          profile={portfolio.profile}
          onOpenResumeTrack={(track) => setResumeModal({ open: true, track })}
        />
      </main>

      <Footer
        profile={portfolio.profile}
        onNavigateSection={handleNavigateSection}
      />

      <ProjectDetailModal
        project={selectedProject}
        linkedIp={linkedIp}
        onClose={closeProject}
      />

      <ResumeModal
        open={resumeModal.open}
        initialTrack={resumeModal.track}
        portfolio={portfolio}
        onClose={() => setResumeModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
