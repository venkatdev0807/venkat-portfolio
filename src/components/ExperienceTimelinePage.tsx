import { useState } from 'react';
import {
  EDUCATION_ITEMS,
  EXPERIENCE_ROLES,
  type CompanyFilter,
} from '../data/portfolioData';

interface ExperienceTimelinePageProps {
  onBackToPortfolio: () => void;
}

const COMPANY_TABS: { id: CompanyFilter; label: string; hoverBorder: string }[] = [
  { id: 'all', label: 'All Roles (3)', hoverBorder: 'hover:border-electric-blue' },
  { id: 'jtek', label: 'JTEK Software', hoverBorder: 'hover:border-electric-blue' },
  { id: 'ascend', label: 'Ascend International', hoverBorder: 'hover:border-violet-accent' },
  {
    id: 'grepthor',
    label: 'Grepthor Software Solutions',
    hoverBorder: 'hover:border-cyan-highlight',
  },
];

const ROLE_STYLES = {
  'electric-blue': {
    dot: 'bg-electric-blue',
    cardHover: 'hover:border-electric-blue',
    focusText: 'text-cyan-highlight',
    companyText: 'text-electric-blue',
    checkIcon: 'text-electric-blue',
    deliverableLabel: 'text-cyan-highlight',
  },
  'violet-accent': {
    dot: 'bg-violet-accent',
    cardHover: 'hover:border-violet-accent',
    focusText: 'text-violet-accent',
    companyText: 'text-violet-accent',
    checkIcon: 'text-violet-accent',
    deliverableLabel: 'text-violet-accent',
  },
  'cyan-highlight': {
    dot: 'bg-cyan-highlight',
    cardHover: 'hover:border-cyan-highlight',
    focusText: 'text-cyan-highlight',
    companyText: 'text-cyan-highlight',
    checkIcon: 'text-cyan-highlight',
    deliverableLabel: 'text-cyan-highlight',
  },
};

export default function ExperienceTimelinePage({
  onBackToPortfolio,
}: ExperienceTimelinePageProps) {
  const [companyFilter, setCompanyFilter] = useState<CompanyFilter>('all');

  const visibleRoles = EXPERIENCE_ROLES.filter(
    (role) => companyFilter === 'all' || role.id === companyFilter
  );

  return (
    <main className="flex-1 pt-24 sm:pt-28">
      {/* Page Header & Career Overview */}
      <section className="py-12 sm:py-16 bg-grid-pattern timeline-glow border-b border-outline-variant/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col gap-3">
              <div className="self-start inline-flex items-center gap-2 rounded-full bg-surface-container border border-outline-variant px-4 py-1.5 font-label text-label-md text-cyan-highlight">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  timeline
                </span>
                <span>6+ Years · Frontend Engineering Progression</span>
              </div>
              <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
                My Professional Journey
              </h1>
              <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant max-w-prose text-pretty">
                A chronological look at how Kagitha Dumani Venkatesh has progressed from building
                responsive single-page applications to leading real-time React.js frontend
                architecture.
              </p>
            </div>

            <button
              type="button"
              onClick={onBackToPortfolio}
              className="self-start md:self-auto inline-flex items-center justify-center gap-2 rounded-full bg-surface-container-high text-on-surface border border-outline-variant px-6 py-3 font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-micro hover:border-electric-blue hover:bg-surface-container-highest"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to Portfolio</span>
            </button>
          </div>

          {/* Interactive Company Filter Bar */}
          <div
            className="flex flex-wrap items-center gap-2.5 pt-2"
            role="tablist"
            aria-label="Filter experience by company"
          >
            {COMPANY_TABS.map((tab) => {
              const isSelected = companyFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setCompanyFilter(tab.id)}
                  className={`rounded-full px-4 py-2 font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-micro ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : `bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface ${tab.hoverBorder}`
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vertical Experience Timeline */}
      <section
        id="timeline"
        className="py-14 sm:py-20 bg-surface-container-low border-b border-outline-variant/40"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative pl-6 sm:pl-12 flex flex-col gap-10">
            {/* Vertical Spine */}
            <div
              className="absolute left-2 sm:left-4 top-4 bottom-4 w-0.5 bg-outline-variant"
              aria-hidden="true"
            />

            {visibleRoles.map((role) => {
              const style = ROLE_STYLES[role.accentColor];
              return (
                <article key={role.id} className="relative">
                  <div
                    className={`absolute -left-6 sm:-left-10 top-7 w-5 h-5 rounded-full ${style.dot} border-4 border-surface-container-low`}
                    aria-hidden="true"
                  />

                  <div
                    className={`rounded-xl bg-surface-container border border-outline-variant p-6 sm:p-8 flex flex-col gap-6 transition-colors duration-showcase ${style.cardHover}`}
                  >
                    {/* Header */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-outline-variant/70">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          {role.isCurrent && (
                            <span className="rounded-full bg-primary-container text-on-primary-container px-3 py-0.5 font-label text-label-sm">
                              Current Role
                            </span>
                          )}
                          <span className={`font-label text-label-sm ${style.focusText}`}>
                            {role.focusTag}
                          </span>
                        </div>
                        <h2 className="font-headline text-headline-md sm:text-headline-lg-mobile text-on-surface">
                          {role.title}
                        </h2>
                        <p className={`font-title text-title-md ${style.companyText}`}>
                          {role.company}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2">
                        <span className="rounded-full bg-surface-container-high border border-outline-variant px-4 py-1.5 font-label text-label-md text-on-surface tabular-nums whitespace-nowrap">
                          {role.period}
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant">
                          {role.domainLabel}
                        </span>
                      </div>
                    </div>

                    {/* Grid: Responsibilities + Stack & Deliverable */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-8 flex flex-col gap-3">
                        <h3 className="font-label text-label-md text-on-surface">
                          Key Responsibilities
                        </h3>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-body-sm sm:text-body-md text-on-surface-variant">
                          {role.responsibilities.map((resp) => (
                            <li key={resp} className="flex items-start gap-2.5">
                              <span
                                className={`material-symbols-outlined ${style.checkIcon} text-body-lg shrink-0 mt-0.5`}
                                aria-hidden="true"
                              >
                                check_circle
                              </span>
                              <span>{resp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="lg:col-span-4 rounded-lg bg-surface-container-low border border-outline-variant p-5 flex flex-col justify-between gap-4">
                        <div className="flex flex-col gap-2">
                          <span className={`font-label text-label-sm ${style.deliverableLabel}`}>
                            {role.deliverableTitle}
                          </span>
                          <p className="font-title text-title-md text-on-surface">
                            {role.deliverableHeading}
                          </p>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {role.deliverableDescription}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {role.deliverableStack.map((tech) => (
                            <span
                              key={tech.name}
                              className={`rounded-full bg-surface-container border border-outline-variant px-3 py-1 font-label text-label-sm ${
                                tech.highlight ? style.deliverableLabel : 'text-on-surface'
                              }`}
                            >
                              {tech.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Academic Foundation */}
      <section className="py-14 sm:py-20 bg-surface border-b border-outline-variant/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-electric-blue">
              Academic Foundation
            </span>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
              Education
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {EDUCATION_ITEMS.map((edu) => (
              <article
                key={edu.degree}
                className={`rounded-md bg-surface-container border border-outline-variant p-6 flex flex-col gap-2 transition-colors duration-showcase ${
                  edu.accent === 'electric-blue'
                    ? 'hover:border-electric-blue'
                    : 'hover:border-violet-accent'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-label text-label-sm tabular-nums ${
                      edu.accent === 'electric-blue' ? 'text-cyan-highlight' : 'text-violet-accent'
                    }`}
                  >
                    {edu.year}
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {edu.affiliation}
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-on-surface">{edu.degree}</h3>
                <p className="font-body text-body-md text-on-surface-variant">{edu.institution}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
