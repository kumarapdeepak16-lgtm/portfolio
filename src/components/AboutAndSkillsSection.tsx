import { useState } from 'react';
import {
  BrainCircuit,
  Code2,
  Cpu,
  Layers,
  Terminal,
  Wrench,
  CircuitBoard,
} from 'lucide-react';
import type {
  IndustryDomain,
  ProfileData,
  ProgrammingSkill,
} from '../types/portfolio.ts';

interface AboutAndSkillsSectionProps {
  profile: ProfileData;
  programmingSkills: ProgrammingSkill[];
  industryDomains: IndustryDomain[];
}

function getSkillIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('verilog') || lower.includes('vhdl')) return Cpu;
  if (lower.includes('embedded')) return CircuitBoard;
  if (lower.includes('shell') || lower.includes('linux')) return Terminal;
  if (lower.includes('python')) return BrainCircuit;
  return Code2;
}

function getDomainIcon(id: string) {
  if (id.includes('embedded')) return CircuitBoard;
  if (id.includes('ai')) return BrainCircuit;
  if (id.includes('vlsi')) return Layers;
  return Wrench;
}

export function AboutAndSkillsSection({
  profile,
  programmingSkills,
  industryDomains,
}: AboutAndSkillsSectionProps) {
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(
    programmingSkills[0]?.id ?? null,
  );
  const [activeDomainId, setActiveDomainId] = useState<string>(
    industryDomains[0]?.id ?? '',
  );

  const selectedSkill =
    programmingSkills.find((s) => s.id === selectedSkillId) || programmingSkills[0];
  const activeDomain =
    industryDomains.find((d) => d.id === activeDomainId) || industryDomains[0];

  return (
    <>
      {/* About Section */}
      <section id="about" className="border-b border-slate-200 bg-[#F6F7FA] py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#1A4ED8] uppercase">
                01 · About
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#071324]">
                Engineering Background
              </h2>

              <dl className="mt-8 space-y-5 border-t border-slate-200 pt-6 text-sm">
                <div>
                  <dt className="text-xs font-medium text-slate-500">Degree &amp; Specialization</dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {profile.degree}
                    <span className="block font-normal text-slate-600">{profile.specialization}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Institution</dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {profile.institution}
                    <span className="block font-normal text-slate-600">{profile.location}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Academic Status</dt>
                  <dd className="mt-1 font-semibold text-slate-900">{profile.academicStatus}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Core Focus</dt>
                  <dd className="mt-1 text-slate-700">
                    VLSI &amp; Semiconductor Design · Embedded Systems · Applied AI · Deep-Tech Ventures
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-8 lg:pl-8">
              <div className="space-y-5 text-[15px] leading-[1.75] text-slate-700">
                {profile.aboutParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-10 grid gap-6 border-t border-slate-200 pt-8 sm:grid-cols-3">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">01</p>
                  <h3 className="mt-1.5 text-sm font-semibold text-[#0B1F3A]">Engineering</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Programming, front-end VLSI design, DFT/STA fundamentals, embedded systems, and AI.
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">02</p>
                  <h3 className="mt-1.5 text-sm font-semibold text-[#0B1F3A]">Innovation</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Three published patents, one copyright grant, and applied multi-disciplinary prototypes.
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">03</p>
                  <h3 className="mt-1.5 text-sm font-semibold text-[#0B1F3A]">Entrepreneurship</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Early-stage ventures across AIOS, land restoration, semiconductor learning, and marine tech.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="border-b border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#1A4ED8] uppercase">
              02 · Technical Capabilities
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#071324]">
              Programming Languages &amp; Hardware Description
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Select a language or technology to inspect its technical scope and linked projects.
              Proficiency labels are qualitative and editable from the Admin Dashboard—no fabricated percentages are displayed.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {programmingSkills.map((skill) => {
              const Icon = getSkillIcon(skill.name);
              const isSelected = selectedSkill?.id === skill.id;
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => setSelectedSkillId(skill.id)}
                  className={`flex flex-col rounded-lg border p-5 text-left transition-all duration-200 ${
                    isSelected
                      ? 'border-[#071324] bg-[#F6F7FA]'
                      : 'border-slate-200 bg-white hover:border-[#071324]/35 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-md border transition-colors ${
                        isSelected
                          ? 'border-[#071324] bg-[#071324] text-white'
                          : 'border-slate-200 bg-slate-50 text-[#071324]'
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.7} />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500">
                      {skill.domainTag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-[#0B1F3A]">
                    {skill.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {skill.description}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                    <span>Level: </span>
                    <span className="font-medium text-slate-700">{skill.proficiencyLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Focused Detail Strip for Selected Programming Skill */}
          {selectedSkill && (
            <div className="mt-6 rounded-lg border border-slate-200 bg-[#F8FAFC] px-6 py-5">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium text-slate-500">
                    Selected Technology · {selectedSkill.domainTag}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                    {selectedSkill.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{selectedSkill.description}</p>
                </div>
                <div className="shrink-0 text-left md:text-right">
                  <p className="text-xs font-medium text-slate-500">Relevant Project Connections</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {selectedSkill.relatedProjects.length > 0
                      ? selectedSkill.relatedProjects.join(' · ')
                      : 'Add connections in Admin'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Industry-Oriented Technical Domains */}
          <div className="mt-20 border-t border-slate-200 pt-16">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#1A4ED8] uppercase">
                  Industry-Oriented Domains
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#071324] sm:text-3xl">
                  Four Core Engineering Tracks
                </h2>
              </div>

              {/* Domain Filter Tabs */}
              <div
                role="tablist"
                aria-label="Engineering domains"
                className="flex flex-wrap items-center gap-1 rounded-md border border-slate-200 bg-[#F6F7FA] p-1"
              >
                {industryDomains.map((domain) => {
                  const active = domain.id === activeDomain?.id;
                  return (
                    <button
                      key={domain.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveDomainId(domain.id)}
                      className={`rounded px-3 py-1.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#071324] text-white'
                          : 'text-slate-600 hover:bg-white hover:text-[#071324]'
                      }`}
                    >
                      {domain.code}. {domain.title.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeDomain && (
              <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
                <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-[#0B1F3A]">
                      {(() => {
                        const Icon = getDomainIcon(activeDomain.id);
                        return <Icon className="h-5 w-5" strokeWidth={1.6} />;
                      })()}
                    </div>
                    <div>
                      <p className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">
                        Domain {activeDomain.code}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-bold text-[#0B1F3A]">
                        {activeDomain.title}
                      </h3>
                      <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                        {activeDomain.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-8 md:grid-cols-3">
                  {activeDomain.groups.map((group) => (
                    <div
                      key={group.label}
                      className={activeDomain.groups.length === 1 ? 'md:col-span-3' : ''}
                    >
                      <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        {group.label}
                      </h4>
                      <ul
                        className={`mt-4 gap-x-8 gap-y-2.5 text-sm text-slate-700 ${
                          activeDomain.groups.length === 1
                            ? 'grid sm:grid-cols-2 lg:grid-cols-3'
                            : 'space-y-2.5'
                        }`}
                      >
                        {group.items.map((item) => (
                          <li
                            key={item}
                            className="flex items-baseline gap-2.5 border-b border-slate-100 pb-2"
                          >
                            <span className="font-mono text-[11px] text-[#1D4ED8]" aria-hidden="true">
                              —
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
