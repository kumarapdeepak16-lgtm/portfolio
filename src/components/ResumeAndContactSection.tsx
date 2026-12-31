import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  Eye,
  Github,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import type { ProfileData } from '../types/portfolio.ts';
import { submitContactInquiryToFirestore } from '../utils/firestoreService.ts';
import { safeUrl } from '../utils/safeUrl.ts';

interface ResumeAndContactSectionProps {
  profile: ProfileData;
  onOpenResumeTrack: (track: 'technical' | 'founder') => void;
}

export function ResumeAndContactSection({
  profile,
  onOpenResumeTrack,
}: ResumeAndContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);

  const reportEmail = 'kumarapdeepak16@gmail.com';
  const techPdf = safeUrl(profile.technicalResumePdfUrl);
  const founderPdf = safeUrl(profile.founderResumePdfUrl);
  const linkedinHref = safeUrl(profile.linkedinUrl);
  const githubHref = safeUrl(profile.githubUrl);

  const buildMailtoHref = (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    const mailSubject = `[Portfolio Query] ${payload.subject}`;
    const mailBody = [
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      `Subject: ${payload.subject}`,
      '',
      'Message:',
      payload.message,
    ].join('\n');
    return `mailto:${reportEmail}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setFallbackMailto(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (trimmedSubject.length < 3) {
      setErrorMessage('Please enter a brief subject line.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMessage('Please include a message of at least 10 characters.');
      return;
    }

    const payload = {
      name: trimmedName,
      email: trimmedEmail,
      subject: trimmedSubject,
      message: trimmedMessage,
    };

    setSubmitting(true);
    try {
      await submitContactInquiryToFirestore(payload);

      let emailed = false;
      try {
        const notifyResp = await fetch('/api/contact/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (notifyResp.ok) {
          const notifyData = (await notifyResp.json()) as { emailed?: boolean };
          emailed = Boolean(notifyData.emailed);
        }
      } catch {
        emailed = false;
      }

      if (emailed) {
        setStatusMessage(
          `Your query has been saved and emailed to ${reportEmail}.`,
        );
      } else {
        setStatusMessage(
          `Your query has been saved to the portfolio inbox for ${reportEmail}. Automatic email delivery activates once SMTP credentials are set in server settings—you can also send it directly using the button below.`,
        );
        setFallbackMailto(buildMailtoHref(payload));
      }

      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : `Could not save your message right now. Please email ${reportEmail} directly.`,
      );
      setFallbackMailto(buildMailtoHref(payload));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Dual Resume Section */}
      <section id="resume" className="border-b border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#1A4ED8] uppercase">
              05 · Curriculum Vitae &amp; Profiles
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#071324]">
              Two Tailored Resume Formats
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Preview or download either the Technical Engineering Resume (for semiconductor, VLSI,
              AI, and embedded roles) or the Founder &amp; Innovation Profile (for investors,
              incubators, and research mentors). Upload custom PDFs anytime in the Admin Dashboard.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {/* Technical Engineering Resume */}
            <article className="dossier-card flex flex-col rounded-lg border border-slate-200 bg-[#F6F7FA] p-7">
              <p className="font-mono text-[11px] font-medium text-[#1A4ED8] uppercase">Track A</p>
              <h3 className="mt-1.5 font-display text-xl font-bold text-[#071324]">
                Technical Engineering Resume
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {profile.technicalResumeSummary}
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-slate-700 border-t border-slate-200 pt-4">
                <li>· Electronics Engineering &amp; VLSI Design specialization</li>
                <li>· Programming languages, DFT, STA, embedded &amp; AI skills</li>
                <li>· Technical projects, certifications &amp; intellectual property</li>
              </ul>
              <div className="mt-auto pt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenResumeTrack('technical')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132C4E]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View / Print Template</span>
                </button>
                {techPdf ? (
                  <a
                    href={techPdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#0B1F3A]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Uploaded PDF</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenResumeTrack('technical')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#0B1F3A]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export PDF</span>
                  </button>
                )}
              </div>
            </article>

            {/* Founder & Innovation Profile */}
            <article className="dossier-card flex flex-col rounded-lg border border-slate-200 bg-[#F6F7FA] p-7">
              <p className="font-mono text-[11px] font-medium text-[#1A4ED8] uppercase">Track B</p>
              <h3 className="mt-1.5 font-display text-xl font-bold text-[#071324]">
                Founder &amp; Innovation Profile
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {profile.founderResumeSummary}
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-slate-700 border-t border-slate-200 pt-4">
                <li>· 3 Published Patents &amp; 1 Copyright Grant (SW-2026023289)</li>
                <li>· MASHA AIOS, Eden Sync, VLSI Expert &amp; Marine R&amp;D</li>
                <li>· Deep-tech vision &amp; entrepreneurial product focus</li>
              </ul>
              <div className="mt-auto pt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenResumeTrack('founder')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132C4E]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View / Print Template</span>
                </button>
                {founderPdf ? (
                  <a
                    href={founderPdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#0B1F3A]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Uploaded PDF</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenResumeTrack('founder')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#0B1F3A]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export PDF</span>
                  </button>
                )}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-b border-slate-200 bg-[#F6F7FA] py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#1A4ED8] uppercase">
                Contact
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#071324]">
                Let&apos;s Build Something Innovative.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Open to technical collaborations, research opportunities, engineering discussions,
                startup partnerships, and technology innovation.
              </p>

              <div className="mt-8 space-y-4 border-t border-slate-200 pt-6 text-sm">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-4 py-3 text-slate-800 transition-colors hover:border-[#0B1F3A]"
                >
                  <span className="inline-flex items-center gap-3 min-w-0">
                    <Mail className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                    <span className="truncate font-medium">{profile.email}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                </a>

                {linkedinHref ? (
                  <a
                    href={linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-4 py-3 text-slate-800 transition-colors hover:border-[#0B1F3A]"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Linkedin className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                      <span className="font-medium">LinkedIn Profile</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </a>
                ) : null}

                {githubHref ? (
                  <a
                    href={githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-4 py-3 text-slate-800 transition-colors hover:border-[#0B1F3A]"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Github className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                      <span className="font-medium">github.com/{profile.githubHandle}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </a>
                ) : null}
              </div>

              <p className="mt-6 text-xs leading-relaxed text-slate-500">
                Submitted queries are recorded in the private Admin Dashboard inbox and routed for
                reporting to <span className="font-medium text-slate-700">{reportEmail}</span>.
                Automatic email forwarding runs automatically once SMTP credentials are configured
                on the server.
              </p>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={200}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@organization.com"
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    maxLength={200}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Collaboration, recruitment, or research inquiry"
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    maxLength={4000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share context about your inquiry, role, project, or partnership opportunity."
                    className="mt-1.5 w-full resize-y rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-4 flex flex-col gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
                  >
                    <span>{errorMessage}</span>
                    {fallbackMailto ? (
                      <div>
                        <a
                          href={fallbackMailto}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-red-800 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-900"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Email Details to {reportEmail}</span>
                        </a>
                      </div>
                    ) : null}
                  </div>
                )}

                {statusMessage && (
                  <div
                    role="status"
                    className="mt-4 flex flex-col gap-3 rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-[#071324]"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1A4ED8]" />
                      <span>{statusMessage}</span>
                    </div>
                    {fallbackMailto ? (
                      <div className="pl-6">
                        <a
                          href={fallbackMailto}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#071324] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#11243E]"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Email Details to {reportEmail}</span>
                        </a>
                      </div>
                    ) : null}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#071324] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#11243E] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Submitting Query...' : 'Submit Inquiry'}</span>
                  </button>

                  <a
                    href={buildMailtoHref({
                      name: name.trim() || 'Portfolio Visitor',
                      email: email.trim() || 'Not provided',
                      subject: subject.trim() || 'Portfolio Inquiry',
                      message: message.trim() || 'Hello Deepak,',
                    })}
                    className="text-xs font-semibold text-[#1A4ED8] hover:text-[#071324]"
                  >
                    Or email {reportEmail} directly
                  </a>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
