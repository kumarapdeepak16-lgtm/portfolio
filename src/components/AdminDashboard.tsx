import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase.ts';
import type {
  AchievementItem,
  CertificationItem,
  ContactInquiry,
  IpRecord,
  PortfolioData,
  ProgrammingSkill,
  ProjectItem,
} from '../types/portfolio.ts';
import { uploadMediaFile } from '../utils/api.ts';
import {
  checkAdminMarker,
  deleteInquiryFromFirestore,
  loadAdminPortfolioFromFirestore,
  loadInquiriesFromFirestore,
  savePortfolioToFirestore,
  updateInquiryStatusInFirestore,
} from '../utils/firestoreService.ts';
import { prepareFileForUpload } from '../utils/imageOptimize.ts';
import { MediaUploadControl } from './MediaUploadControl.tsx';

interface AdminDashboardProps {
  onExit: () => void;
  onPortfolioSaved: (next: PortfolioData) => void;
}

type AdminTab =
  | 'profile'
  | 'projects'
  | 'ip'
  | 'skills'
  | 'certifications'
  | 'achievements'
  | 'inbox';

export function AdminDashboard({ onExit, onPortfolioSaved }: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string>('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('profile');
  const [draft, setDraft] = useState<PortfolioData | null>(null);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [selectedIpId, setSelectedIpId] = useState<string>('');
  const [uploadingShot, setUploadingShot] = useState(false);

  const loadProtectedData = async () => {
    const [fullPortfolio, inboxItems] = await Promise.all([
      loadAdminPortfolioFromFirestore(),
      loadInquiriesFromFirestore(),
    ]);
    setDraft(fullPortfolio);
    setSelectedProjectId(fullPortfolio.projects[0]?.id ?? '');
    setSelectedIpId(fullPortfolio.ipRecords[0]?.id ?? '');
    setInquiries(inboxItems);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      if (!nextUser) {
        setToken('');
        setIsAuthorized(false);
        setDraft(null);
        setInquiries([]);
        setAuthLoading(false);
        return;
      }
      const isEmailAdmin =
        nextUser.email === ADMIN_EMAIL && nextUser.emailVerified === true;
      const hasMarker = isEmailAdmin ? false : await checkAdminMarker(nextUser.uid);
      if (!isEmailAdmin && !(nextUser.emailVerified && hasMarker)) {
        setIsAuthorized(false);
        setToken('');
        setDraft(null);
        setAuthError(
          `Signed in as ${nextUser.email || 'unknown account'}. Admin access is restricted to the verified portfolio owner account.`,
        );
        setAuthLoading(false);
        return;
      }
      try {
        const idToken = await nextUser.getIdToken();
        setToken(idToken);
        setIsAuthorized(true);
        await loadProtectedData();
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to load admin data from Firebase.');
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth).catch(() => {});
    setToken('');
    setIsAuthorized(false);
    setDraft(null);
    setInquiries([]);
    setSaveMessage(null);
  };

  const handleSaveAll = async () => {
    if (!user || !draft) return;
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);
    try {
      const saved = await savePortfolioToFirestore(draft, user.uid);
      setDraft(saved);
      onPortfolioSaved(saved);
      setSaveMessage('All portfolio changes saved to Cloud Firestore.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save changes to Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    if (!draft) return;
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const addProject = () => {
    if (!draft) return;
    const id = `proj-${Date.now()}`;
    const newProj: ProjectItem = {
      id,
      slug: id,
      category: 'startup',
      code: `Project ${String(draft.projects.length + 1).padStart(2, '0')}`,
      title: 'New Engineering Project',
      statusLabel: 'In Progress',
      shortSummary: 'Concise engineering summary.',
      overview: '',
      problemStatement: '',
      proposedSolution: '',
      technicalArchitecture: '',
      technologies: [],
      highlights: [],
      developmentProcess: [],
      ipReferenceId: '',
      coverImageUrl: '',
      screenshots: [],
      architectureDiagramUrl: '',
      demoVideoUrl: '',
      githubUrl: '',
      liveDemoUrl: '',
      disclaimerNote: '',
      published: false,
    };
    setDraft({ ...draft, projects: [...draft.projects, newProj] });
    setSelectedProjectId(id);
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    if (!draft) return;
    setDraft({
      ...draft,
      projects: draft.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const removeProject = (id: string) => {
    if (!draft) return;
    const next = draft.projects.filter((p) => p.id !== id);
    setDraft({ ...draft, projects: next });
    setSelectedProjectId(next[0]?.id ?? '');
  };

  const addScreenshotToProject = async (projectId: string, fileList: FileList | null) => {
    if (!fileList || !token || !draft) return;
    const target = draft.projects.find((p) => p.id === projectId);
    if (!target) return;
    setUploadingShot(true);
    setSaveError(null);
    try {
      const activeToken = auth.currentUser ? await auth.currentUser.getIdToken() : token;
      const additions = [...target.screenshots];
      for (const file of Array.from(fileList)) {
        if (!file.type.startsWith('image/')) continue;
        const prepared = await prepareFileForUpload(file);
        const uploaded = await uploadMediaFile(activeToken, prepared.dataBase64, file.name);
        additions.push({
          id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: uploaded.url,
          caption: file.name.replace(/\.[^.]+$/, ''),
        });
      }
      updateProject(projectId, { screenshots: additions });
      setSaveMessage('Screenshots uploaded. Click Save Changes to persist.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Screenshot upload failed.');
    } finally {
      setUploadingShot(false);
    }
  };

  const addIpRecord = () => {
    if (!draft) return;
    const id = `ip-${Date.now()}`;
    const nextIp: IpRecord = {
      id,
      code: `IP ${String(draft.ipRecords.length + 1).padStart(2, '0')}`,
      kind: 'patent',
      statusLabel: 'Published Patent',
      title: 'New Intellectual Property Filing',
      officialTitle: '',
      summary: '',
      highlights: [],
      patentPublicationNumber: '',
      inventorDetails: '',
      publicationDate: '',
      copyrightRegistrationNumber: '',
      grantDate: '',
      coverImageUrl: '',
      documentPdfUrl: '',
      verificationUrl: '',
      disclaimerNote: '',
      published: false,
    };
    setDraft({ ...draft, ipRecords: [...draft.ipRecords, nextIp] });
    setSelectedIpId(id);
  };

  const updateIp = (id: string, patch: Partial<IpRecord>) => {
    if (!draft) return;
    setDraft({
      ...draft,
      ipRecords: draft.ipRecords.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  };

  const addSkill = () => {
    if (!draft) return;
    const skill: ProgrammingSkill = {
      id: `skill-${Date.now()}`,
      name: 'New Technology',
      domainTag: 'Engineering',
      description: '',
      proficiencyLabel: 'Editable in Admin',
      relatedProjects: [],
      published: true,
    };
    setDraft({ ...draft, programmingSkills: [...draft.programmingSkills, skill] });
  };

  const updateSkill = (id: string, patch: Partial<ProgrammingSkill>) => {
    if (!draft) return;
    setDraft({
      ...draft,
      programmingSkills: draft.programmingSkills.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const addCertification = () => {
    if (!draft) return;
    const cert: CertificationItem = {
      id: `cert-${Date.now()}`,
      title: 'New Certification',
      issuingOrganization: '',
      dateLabel: '',
      kind: 'Certification',
      description: '',
      credentialNote: '',
      imageUrl: '',
      pdfUrl: '',
      verificationUrl: '',
      published: true,
    };
    setDraft({ ...draft, certifications: [...draft.certifications, cert] });
  };

  const updateCertification = (id: string, patch: Partial<CertificationItem>) => {
    if (!draft) return;
    setDraft({
      ...draft,
      certifications: draft.certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const addAchievement = () => {
    if (!draft) return;
    const ach: AchievementItem = {
      id: `ach-${Date.now()}`,
      category: 'Hackathon',
      title: 'New Achievement or Participation',
      organization: '',
      dateLabel: '',
      description: '',
      published: true,
    };
    setDraft({ ...draft, achievements: [...draft.achievements, ach] });
  };

  const updateAchievement = (id: string, patch: Partial<AchievementItem>) => {
    if (!draft) return;
    setDraft({
      ...draft,
      achievements: draft.achievements.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    });
  };

  // Auth Gate Screen (Firebase Google Sign-In)
  if (!isAuthorized || !token || !draft) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-5 py-14">
        <div className="mx-auto max-w-md">
          <button
            type="button"
            onClick={onExit}
            className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Public Portfolio</span>
          </button>

          <div className="rounded-lg border border-slate-200 bg-white p-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-[#0B1F3A]">
              <Lock className="h-5 w-5" />
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold text-[#0B1F3A]">
              Portfolio Admin CMS
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {authLoading
                ? 'Verifying Firebase authentication session...'
                : 'Sign in with your verified Google owner account to manage portfolio content, intellectual property filings, uploads, and contact inquiries in Cloud Firestore.'}
            </p>

            {authError && (
              <p role="alert" className="mt-4 rounded bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {authError}
              </p>
            )}

            {!authLoading ? (
              <div className="mt-6 space-y-3">
                {user && !isAuthorized ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:border-[#0B1F3A]"
                  >
                    Sign Out &amp; Switch Account
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleGoogleSignIn}
                    className="w-full rounded-md bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132C4E] disabled:opacity-60"
                  >
                    {authBusy ? 'Opening Google Sign-In...' : 'Sign In with Google'}
                  </button>
                )}
              </div>
            ) : null}

            <p className="mt-6 border-t border-slate-100 pt-4 text-[11px] leading-relaxed text-slate-500">
              Access is enforced by Firebase Authentication and Cloud Firestore security rules.
              Only the verified portfolio owner account can modify content or read private
              contact inquiries.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const activeProject =
    draft.projects.find((p) => p.id === selectedProjectId) || draft.projects[0];
  const activeIp =
    draft.ipRecords.find((i) => i.id === selectedIpId) || draft.ipRecords[0];
  const newInquiryCount = inquiries.filter((i) => i.status === 'new').length;

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'profile', label: 'Profile & Resumes' },
    { id: 'projects', label: `Projects (${draft.projects.length})` },
    { id: 'ip', label: `Patents & IP (${draft.ipRecords.length})` },
    { id: 'skills', label: 'Skills' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'inbox', label: newInquiryCount > 0 ? `Inbox (${newInquiryCount})` : 'Inbox' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Portfolio</span>
            </button>
            <h1 className="font-display text-base font-bold text-[#0B1F3A]">
              Admin CMS Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0B1F3A]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveAll}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#132C4E] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-t border-slate-100 bg-slate-50">
          <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 py-1.5 sm:px-8">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  tab === item.id
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-600 hover:bg-white hover:text-[#0B1F3A]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        {saveMessage && (
          <div className="mb-6 flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-[#0B1F3A]">
            <CheckCircle2 className="h-4 w-4 text-[#1D4ED8]" />
            <span>{saveMessage}</span>
          </div>
        )}
        {saveError && (
          <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
            {saveError}
          </div>
        )}

        {/* PROFILE & RESUMES TAB */}
        {tab === 'profile' && (
          <div className="space-y-6 rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Profile Identity &amp; Documents
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Full Name"
                value={draft.profile.name}
                onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, name: v } })}
              />
              <Field
                label="Professional Email"
                value={draft.profile.email}
                onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, email: v } })}
              />
              <div className="md:col-span-2">
                <Field
                  label="Professional Headline"
                  value={draft.profile.headline}
                  onChange={(v) =>
                    setDraft({ ...draft, profile: { ...draft.profile, headline: v } })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <Field
                  label="Hero Tagline"
                  value={draft.profile.heroTagline}
                  onChange={(v) =>
                    setDraft({ ...draft, profile: { ...draft.profile, heroTagline: v } })
                  }
                />
              </div>
              <Field
                label="LinkedIn URL"
                value={draft.profile.linkedinUrl}
                onChange={(v) =>
                  setDraft({ ...draft, profile: { ...draft.profile, linkedinUrl: v } })
                }
              />
              <Field
                label="GitHub URL"
                value={draft.profile.githubUrl}
                onChange={(v) =>
                  setDraft({ ...draft, profile: { ...draft.profile, githubUrl: v } })
                }
              />
              <Field
                label="Degree"
                value={draft.profile.degree}
                onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, degree: v } })}
              />
              <Field
                label="Specialization"
                value={draft.profile.specialization}
                onChange={(v) =>
                  setDraft({ ...draft, profile: { ...draft.profile, specialization: v } })
                }
              />
              <Field
                label="Institution"
                value={draft.profile.institution}
                onChange={(v) =>
                  setDraft({ ...draft, profile: { ...draft.profile, institution: v } })
                }
              />
              <Field
                label="Academic Status"
                value={draft.profile.academicStatus}
                onChange={(v) =>
                  setDraft({ ...draft, profile: { ...draft.profile, academicStatus: v } })
                }
              />
            </div>

            <div className="grid gap-5 border-t border-slate-100 pt-6 md:grid-cols-2">
              <MediaUploadControl
                token={token}
                label="Profile Photograph"
                accept="image"
                value={draft.profile.profilePhotoUrl}
                helperText="Optimized automatically before upload to server storage."
                onChange={(url) =>
                  setDraft({ ...draft, profile: { ...draft.profile, profilePhotoUrl: url } })
                }
              />
              <MediaUploadControl
                token={token}
                label="Optional Hero Cover Photograph"
                accept="image"
                value={draft.profile.coverPhotoUrl}
                helperText="Displays subtly behind the hero section when provided."
                onChange={(url) =>
                  setDraft({ ...draft, profile: { ...draft.profile, coverPhotoUrl: url } })
                }
              />
              <MediaUploadControl
                token={token}
                label="Technical Engineering Resume (PDF)"
                accept="pdf"
                value={draft.profile.technicalResumePdfUrl}
                onChange={(url) =>
                  setDraft({
                    ...draft,
                    profile: { ...draft.profile, technicalResumePdfUrl: url },
                  })
                }
              />
              <MediaUploadControl
                token={token}
                label="Founder & Innovation Profile (PDF)"
                accept="pdf"
                value={draft.profile.founderResumePdfUrl}
                onChange={(url) =>
                  setDraft({ ...draft, profile: { ...draft.profile, founderResumePdfUrl: url } })
                }
              />
            </div>

            <div className="grid gap-5 border-t border-slate-100 pt-6 md:grid-cols-2">
              <TextArea
                label="Technical Resume Summary"
                value={draft.profile.technicalResumeSummary}
                onChange={(v) =>
                  setDraft({ ...draft, profile: { ...draft.profile, technicalResumeSummary: v } })
                }
              />
              <TextArea
                label="Founder Profile Summary"
                value={draft.profile.founderResumeSummary}
                onChange={(v) =>
                  setDraft({ ...draft, profile: { ...draft.profile, founderResumeSummary: v } })
                }
              />
            </div>
          </div>
        )}

        {/* PROJECTS TAB */}
        {tab === 'projects' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <aside className="lg:col-span-4 space-y-2">
              <button
                type="button"
                onClick={addProject}
                className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#132C4E]"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Project</span>
              </button>
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                {draft.projects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedProjectId(p.id)}
                    className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs transition-colors ${
                      p.id === activeProject?.id ? 'bg-slate-50 font-semibold text-[#0B1F3A]' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{p.title}</span>
                    <span className="shrink-0 text-[10px] font-medium text-slate-400">
                      {p.published ? 'Live' : 'Draft'}
                    </span>
                  </button>
                ))}
              </div>
            </aside>

            {activeProject && (
              <div className="lg:col-span-8 space-y-5 rounded-lg border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Edit Project
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateProject(activeProject.id, { published: !activeProject.published })
                      }
                      className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold ${
                        activeProject.published
                          ? 'border-blue-200 bg-blue-50 text-[#1D4ED8]'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {activeProject.published ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                      <span>{activeProject.published ? 'Published' : 'Draft (Hidden)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProject(activeProject.id)}
                      className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Project Title"
                    value={activeProject.title}
                    onChange={(v) => updateProject(activeProject.id, { title: v })}
                  />
                  <Field
                    label="Status Label"
                    value={activeProject.statusLabel}
                    onChange={(v) => updateProject(activeProject.id, { statusLabel: v })}
                  />
                  <Field
                    label="Code / Index"
                    value={activeProject.code}
                    onChange={(v) => updateProject(activeProject.id, { code: v })}
                  />
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Section</label>
                    <select
                      value={activeProject.category}
                      onChange={(e) =>
                        updateProject(activeProject.id, {
                          category: e.target.value as 'completed' | 'startup',
                        })
                      }
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="completed">Completed &amp; IP-Backed Project</option>
                      <option value="startup">Startup / Ongoing Innovation</option>
                    </select>
                  </div>
                  <Field
                    label="GitHub Repository URL"
                    value={activeProject.githubUrl}
                    onChange={(v) => updateProject(activeProject.id, { githubUrl: v })}
                  />
                  <Field
                    label="Live Demo URL"
                    value={activeProject.liveDemoUrl}
                    onChange={(v) => updateProject(activeProject.id, { liveDemoUrl: v })}
                  />
                  <Field
                    label="Demo Video URL (YouTube / Vimeo)"
                    value={activeProject.demoVideoUrl}
                    onChange={(v) => updateProject(activeProject.id, { demoVideoUrl: v })}
                  />
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Linked IP Record
                    </label>
                    <select
                      value={activeProject.ipReferenceId}
                      onChange={(e) =>
                        updateProject(activeProject.id, { ipReferenceId: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">None</option>
                      {draft.ipRecords.map((ip) => (
                        <option key={ip.id} value={ip.id}>
                          {ip.code} — {ip.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <TextArea
                  label="Card Summary"
                  value={activeProject.shortSummary}
                  onChange={(v) => updateProject(activeProject.id, { shortSummary: v })}
                />
                <TextArea
                  label="Full Overview"
                  value={activeProject.overview}
                  onChange={(v) => updateProject(activeProject.id, { overview: v })}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextArea
                    label="Problem Statement"
                    value={activeProject.problemStatement}
                    onChange={(v) => updateProject(activeProject.id, { problemStatement: v })}
                  />
                  <TextArea
                    label="Proposed Solution"
                    value={activeProject.proposedSolution}
                    onChange={(v) => updateProject(activeProject.id, { proposedSolution: v })}
                  />
                </div>
                <TextArea
                  label="Technical Architecture Notes"
                  value={activeProject.technicalArchitecture}
                  onChange={(v) => updateProject(activeProject.id, { technicalArchitecture: v })}
                />
                <Field
                  label="Technologies (comma-separated)"
                  value={activeProject.technologies.join(', ')}
                  onChange={(v) =>
                    updateProject(activeProject.id, {
                      technologies: v
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />

                <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <MediaUploadControl
                    token={token}
                    label="Project Cover Image"
                    accept="image"
                    value={activeProject.coverImageUrl}
                    onChange={(url) => updateProject(activeProject.id, { coverImageUrl: url })}
                  />
                  <MediaUploadControl
                    token={token}
                    label="Architecture Diagram"
                    accept="image"
                    value={activeProject.architectureDiagramUrl}
                    onChange={(url) =>
                      updateProject(activeProject.id, { architectureDiagramUrl: url })
                    }
                  />
                </div>

                {/* Multiple Screenshots Uploader */}
                <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Project Gallery / Screenshots ({activeProject.screenshots.length})
                    </span>
                    <label className="cursor-pointer rounded border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0B1F3A] hover:border-[#0B1F3A]">
                      {uploadingShot ? 'Uploading...' : 'Add Multiple Images'}
                      <input
                        type="file"
                        multiple
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="hidden"
                        onChange={(e) => {
                          void addScreenshotToProject(activeProject.id, e.target.files);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>

                  {activeProject.screenshots.length > 0 && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {activeProject.screenshots.map((shot) => (
                        <div
                          key={shot.id}
                          className="rounded border border-slate-200 bg-white p-2 space-y-2"
                        >
                          <img
                            src={shot.url}
                            alt={shot.caption}
                            className="h-28 w-full rounded object-cover"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={shot.caption}
                              onChange={(e) =>
                                updateProject(activeProject.id, {
                                  screenshots: activeProject.screenshots.map((s) =>
                                    s.id === shot.id ? { ...s, caption: e.target.value } : s,
                                  ),
                                })
                              }
                              placeholder="Image caption"
                              className="flex-1 rounded border border-slate-200 px-2 py-1 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateProject(activeProject.id, {
                                  screenshots: activeProject.screenshots.filter(
                                    (s) => s.id !== shot.id,
                                  ),
                                })
                              }
                              className="rounded p-1 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* INTELLECTUAL PROPERTY TAB */}
        {tab === 'ip' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <aside className="lg:col-span-4 space-y-2">
              <button
                type="button"
                onClick={addIpRecord}
                className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#132C4E]"
              >
                <Plus className="h-4 w-4" />
                <span>Add IP Record</span>
              </button>
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                {draft.ipRecords.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedIpId(item.id)}
                    className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs ${
                      item.id === activeIp?.id
                        ? 'bg-slate-50 font-semibold text-[#0B1F3A]'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">
                      {item.code}: {item.title}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {item.published ? 'Live' : 'Draft'}
                    </span>
                  </button>
                ))}
              </div>
            </aside>

            {activeIp && (
              <div className="lg:col-span-8 space-y-4 rounded-lg border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Edit Patent / Copyright Filing
                  </h2>
                  <button
                    type="button"
                    onClick={() => updateIp(activeIp.id, { published: !activeIp.published })}
                    className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold ${
                      activeIp.published
                        ? 'border-blue-200 bg-blue-50 text-[#1D4ED8]'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    {activeIp.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    <span>{activeIp.published ? 'Published' : 'Draft'}</span>
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Display Title"
                    value={activeIp.title}
                    onChange={(v) => updateIp(activeIp.id, { title: v })}
                  />
                  <Field
                    label="Official Registered Title"
                    value={activeIp.officialTitle}
                    onChange={(v) => updateIp(activeIp.id, { officialTitle: v })}
                  />
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">IP Type</label>
                    <select
                      value={activeIp.kind}
                      onChange={(e) =>
                        updateIp(activeIp.id, {
                          kind: e.target.value as 'patent' | 'copyright',
                        })
                      }
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="patent">Patent</option>
                      <option value="copyright">Copyright</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Official Status
                    </label>
                    <select
                      value={activeIp.statusLabel}
                      onChange={(e) =>
                        updateIp(activeIp.id, {
                          statusLabel: e.target.value as IpRecord['statusLabel'],
                        })
                      }
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Published Patent">Published Patent</option>
                      <option value="Granted Patent">Granted Patent</option>
                      <option value="Copyright Granted">Copyright Granted</option>
                    </select>
                  </div>
                  <Field
                    label="Patent Publication Number"
                    value={activeIp.patentPublicationNumber}
                    onChange={(v) => updateIp(activeIp.id, { patentPublicationNumber: v })}
                  />
                  <Field
                    label="Publication Date"
                    value={activeIp.publicationDate}
                    onChange={(v) => updateIp(activeIp.id, { publicationDate: v })}
                  />
                  <Field
                    label="Copyright Registration Number"
                    value={activeIp.copyrightRegistrationNumber}
                    onChange={(v) => updateIp(activeIp.id, { copyrightRegistrationNumber: v })}
                  />
                  <Field
                    label="Grant Date"
                    value={activeIp.grantDate}
                    onChange={(v) => updateIp(activeIp.id, { grantDate: v })}
                  />
                  <Field
                    label="Inventor Details"
                    value={activeIp.inventorDetails}
                    onChange={(v) => updateIp(activeIp.id, { inventorDetails: v })}
                  />
                  <Field
                    label="Official Verification Link"
                    value={activeIp.verificationUrl}
                    onChange={(v) => updateIp(activeIp.id, { verificationUrl: v })}
                  />
                </div>

                <TextArea
                  label="Summary"
                  value={activeIp.summary}
                  onChange={(v) => updateIp(activeIp.id, { summary: v })}
                />

                <div className="border-t border-slate-100 pt-4">
                  <MediaUploadControl
                    token={token}
                    label="Patent / Copyright Document (PDF)"
                    accept="pdf"
                    value={activeIp.documentPdfUrl}
                    onChange={(url) => updateIp(activeIp.id, { documentPdfUrl: url })}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* SKILLS TAB */}
        {tab === 'skills' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={addSkill}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>Add Skill</span>
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {draft.programmingSkills.map((skill) => (
                <div key={skill.id} className="space-y-3 rounded-lg border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Field
                      label="Name"
                      value={skill.name}
                      onChange={(v) => updateSkill(skill.id, { name: v })}
                    />
                    <button
                      type="button"
                      onClick={() => updateSkill(skill.id, { published: !skill.published })}
                      className="mt-5 rounded border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600"
                    >
                      {skill.published ? 'Live' : 'Hidden'}
                    </button>
                  </div>
                  <Field
                    label="Proficiency Label (no fake percentages)"
                    value={skill.proficiencyLabel}
                    onChange={(v) => updateSkill(skill.id, { proficiencyLabel: v })}
                  />
                  <TextArea
                    label="Description"
                    value={skill.description}
                    onChange={(v) => updateSkill(skill.id, { description: v })}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CERTIFICATIONS TAB */}
        {tab === 'certifications' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={addCertification}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>Add Certificate</span>
              </button>
            </div>
            <div className="space-y-4">
              {draft.certifications.map((cert) => (
                <div key={cert.id} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#0B1F3A]">{cert.title}</h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateCertification(cert.id, { published: !cert.published })
                        }
                        className="rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600"
                      >
                        {cert.published ? 'Published' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            certifications: draft.certifications.filter((c) => c.id !== cert.id),
                          })
                        }
                        className="rounded border border-red-200 p-1.5 text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Certificate Title"
                      value={cert.title}
                      onChange={(v) => updateCertification(cert.id, { title: v })}
                    />
                    <Field
                      label="Issuing Organization"
                      value={cert.issuingOrganization}
                      onChange={(v) => updateCertification(cert.id, { issuingOrganization: v })}
                    />
                    <Field
                      label="Completion / Participation Date"
                      value={cert.dateLabel}
                      onChange={(v) => updateCertification(cert.id, { dateLabel: v })}
                    />
                    <Field
                      label="Verification URL"
                      value={cert.verificationUrl}
                      onChange={(v) => updateCertification(cert.id, { verificationUrl: v })}
                    />
                  </div>
                  <div>
                    <MediaUploadControl
                      token={token}
                      label="Certificate PDF"
                      accept="pdf"
                      value={cert.pdfUrl}
                      onChange={(url) => updateCertification(cert.id, { pdfUrl: url })}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ACHIEVEMENTS TAB */}
        {tab === 'achievements' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={addAchievement}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>Add Achievement / Hackathon</span>
              </button>
            </div>
            <div className="space-y-4">
              {draft.achievements.map((ach) => (
                <div key={ach.id} className="space-y-3 rounded-lg border border-slate-200 bg-white p-5">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Field
                      label="Title"
                      value={ach.title}
                      onChange={(v) => updateAchievement(ach.id, { title: v })}
                    />
                    <Field
                      label="Organization"
                      value={ach.organization}
                      onChange={(v) => updateAchievement(ach.id, { organization: v })}
                    />
                    <Field
                      label="Date"
                      value={ach.dateLabel}
                      onChange={(v) => updateAchievement(ach.id, { dateLabel: v })}
                    />
                  </div>
                  <TextArea
                    label="Description"
                    value={ach.description}
                    onChange={(v) => updateAchievement(ach.id, { description: v })}
                  />
                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => updateAchievement(ach.id, { published: !ach.published })}
                      className="text-xs font-semibold text-[#1D4ED8]"
                    >
                      {ach.published ? 'Hide from timeline' : 'Publish to timeline'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          achievements: draft.achievements.filter((a) => a.id !== ach.id),
                        })
                      }
                      className="text-xs font-semibold text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INBOX TAB */}
        {tab === 'inbox' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Contact Form Inquiries ({inquiries.length})
            </h2>
            {inquiries.length === 0 ? (
              <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                No messages submitted yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <article key={inq.id} className="rounded-lg border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#1D4ED8] uppercase">{inq.status}</span>
                        <span aria-hidden="true">·</span>
                        <span>{new Date(inq.createdAt).toLocaleString()}</span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-[#0B1F3A]">
                        {inq.subject}
                      </h3>
                      <p className="text-xs text-slate-600">
                        From <strong className="text-slate-900">{inq.name}</strong> ({inq.email})
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: ${inq.subject}`)}`}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-[#0B1F3A]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Reply</span>
                      </a>
                      {inq.status === 'new' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await updateInquiryStatusInFirestore(inq.id, 'read');
                            setInquiries((prev) =>
                              prev.map((i) => (i.id === inq.id ? { ...i, status: 'read' } : i)),
                            );
                          }}
                          className="rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteInquiryFromFirestore(inq.id);
                          setInquiries((prev) => prev.filter((i) => i.id !== inq.id));
                        }}
                        className="rounded border border-red-200 p-1.5 text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{inq.message}</p>
                </article>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
      />
    </div>
  );
}
