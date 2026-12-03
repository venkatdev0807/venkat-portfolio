import { useRef, useState } from 'react';
import { PROJECTS, type ProjectId } from '../data/portfolioData';

type ProjectFilter = 'all' | 'react' | 'fullstack';

interface ProjectsSectionProps {
  onSelectProject: (id: ProjectId) => void;
}

export default function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all');
  const sliderRef = useRef<HTMLDivElement>(null);

  const mysikh = PROJECTS.mysikh;
  const chillbaby = PROJECTS.chillbaby;
  const royalstamp = PROJECTS.royalstamp;
  const gowash = PROJECTS.gowash;

  const showMySikh = projectFilter === 'all' || projectFilter === 'fullstack';
  const showChillBaby = projectFilter === 'all' || projectFilter === 'react';
  const showRoyalStamp = projectFilter === 'all' || projectFilter === 'react';
  const showGoWash = projectFilter === 'all' || projectFilter === 'fullstack';

  const slideBy = (direction: 'prev' | 'next') => {
    const el = sliderRef.current;
    if (!el) return;
    const step = Math.max(340, el.clientWidth * 0.72);
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="projects"
      className="py-16 sm:py-24 lg:py-28 bg-surface border-b border-outline-variant/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-electric-blue">Production Work</span>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
              Things I&apos;ve <span className="italic text-primary">built.</span>
            </h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-prose">
              Slide through real-world web applications architected for real-time collaboration,
              interactive canvas editing, document verification, and multi-branch operations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'react', label: 'React' },
                  { id: 'fullstack', label: 'Fullstack' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={projectFilter === tab.id}
                  onClick={() => {
                    setProjectFilter(tab.id);
                    sliderRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                  }}
                  className={`rounded-full px-4 py-2 font-label text-label-md whitespace-nowrap transition-colors duration-micro ${
                    projectFilter === tab.id
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Slider Controls */}
            <div className="flex items-center gap-2 pl-2 border-l border-outline-variant">
              <button
                type="button"
                aria-label="Slide projects left"
                onClick={() => slideBy('prev')}
                className="w-10 h-10 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <button
                type="button"
                aria-label="Slide projects right"
                onClick={() => slideBy('next')}
                className="w-10 h-10 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Sliding Project Blocks Track */}
        <div
          ref={sliderRef}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 no-scrollbar"
        >
          {/* Project 1: MySikhCommunity */}
          {showMySikh && (
            <article className="snap-start shrink-0 w-[90vw] sm:w-[540px] lg:w-[620px] group rounded-xl bg-surface-container border border-outline-variant overflow-hidden flex flex-col justify-between transition-colors duration-showcase hover:border-primary">
              {/* Custom Browser Preview Mockup */}
              <div className="bg-surface-container-low p-4 sm:p-5 border-b border-outline-variant overflow-hidden">
                <div className="w-full rounded-lg bg-surface border border-outline-variant overflow-hidden transition-transform duration-showcase ease-showcase group-hover:scale-[1.02]">
                  <div className="px-4 py-2.5 bg-surface-container-high border-b border-outline-variant flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-error" />
                      <span className="w-2.5 h-2.5 rounded-full bg-warning" />
                      <span className="w-2.5 h-2.5 rounded-full bg-success" />
                    </div>
                    <span className="font-label text-label-sm text-on-surface-variant truncate">
                      MySikhCommunity · Real-Time Marketplace
                    </span>
                    <span className="rounded-full bg-secondary-container text-on-secondary-container px-2 py-0.5 font-label text-label-sm whitespace-nowrap shrink-0">
                      Live Socket.IO
                    </span>
                  </div>

                  <div className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-7 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-title text-title-md text-on-surface">
                          Event &amp; Vendor Discovery
                        </span>
                        <span className="font-label text-label-sm text-cyan-highlight">
                          Filters Active
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded bg-surface-container p-2.5 border border-outline-variant flex flex-col gap-0.5">
                          <span className="font-label text-label-sm text-primary">Catering</span>
                          <span className="font-body text-body-sm text-on-surface">
                            Booking Calendar
                          </span>
                        </div>
                        <div className="rounded bg-surface-container p-2.5 border border-outline-variant flex flex-col gap-0.5">
                          <span className="font-label text-label-sm text-secondary">Venues</span>
                          <span className="font-body text-body-sm text-on-surface">
                            Payment Checkout
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:col-span-5 rounded bg-surface-container p-3 border border-outline-variant flex flex-col justify-between gap-2.5">
                      <div className="flex items-center justify-between border-b border-outline-variant pb-1.5">
                        <span className="font-label text-label-sm text-on-surface">
                          Real-Time Chat
                        </span>
                        <span className="w-2 h-2 rounded-full bg-success" aria-label="Connected" />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <div className="rounded bg-surface-container-high px-2.5 py-1 text-label-sm text-on-surface-variant self-start">
                          Vendor confirmed
                        </div>
                        <div className="rounded bg-primary-container px-2.5 py-1 text-label-sm text-on-primary-container self-end">
                          Slot locked
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 flex flex-col justify-between gap-5 flex-1">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary-container text-on-primary-container px-3 py-1 font-label text-label-sm">
                      {mysikh.badge}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {mysikh.company}
                    </span>
                  </div>
                  <h3 className="font-headline text-headline-md text-on-surface">
                    {mysikh.shortTitle}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">{mysikh.summary}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {mysikh.tech.map((t) => (
                      <span
                        key={t.name}
                        className={`rounded-full bg-surface-container-high border border-outline-variant px-3 py-1 font-label text-label-sm ${
                          t.accentClass || 'text-on-surface'
                        }`}
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onSelectProject('mysikh')}
                    className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 font-body text-label-lg whitespace-nowrap shrink-0 transition-transform duration-micro hover:-translate-y-0.5 hover:bg-cyan-highlight hover:text-on-tertiary"
                  >
                    <span>View Details</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </article>
          )}

          {/* Project 2: Chill Baby Technologies */}
          {showChillBaby && (
            <article className="snap-start shrink-0 w-[90vw] sm:w-[440px] lg:w-[470px] group rounded-xl bg-surface-container border border-outline-variant overflow-hidden flex flex-col justify-between transition-colors duration-showcase hover:border-secondary">
              <div className="bg-surface-container-low p-4 sm:p-5 border-b border-outline-variant overflow-hidden">
                <div className="w-full rounded-lg bg-surface border border-outline-variant overflow-hidden transition-transform duration-showcase ease-showcase group-hover:scale-[1.02]">
                  <div className="px-4 py-2 bg-surface-container-high border-b border-outline-variant flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Konva.js Design Studio
                    </span>
                    <span className="rounded-full bg-secondary-container text-on-secondary-container px-2.5 py-0.5 font-label text-label-sm whitespace-nowrap">
                      Canvas Editor
                    </span>
                  </div>
                  <div className="p-4 grid grid-cols-12 gap-3 items-center">
                    <div className="col-span-3 flex flex-col gap-2">
                      <div className="rounded bg-surface-container p-2 border border-outline-variant text-center font-label text-label-sm text-on-surface-variant">
                        Text
                      </div>
                      <div className="rounded bg-surface-container p-2 border border-outline-variant text-center font-label text-label-sm text-on-surface-variant">
                        Image
                      </div>
                      <div className="rounded bg-surface-container p-2 border border-outline-variant flex justify-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-primary" />
                        <span className="w-3 h-3 rounded-full bg-secondary" />
                        <span className="w-3 h-3 rounded-full bg-cyan-highlight" />
                      </div>
                    </div>
                    <div className="col-span-9 rounded bg-surface-container-low border border-dashed border-secondary p-5 flex flex-col items-center justify-center gap-2 text-center">
                      <div className="rounded border border-cyan-highlight px-4 py-2 bg-surface-container text-label-md text-on-surface">
                        Drag, Resize &amp; Customize
                      </div>
                      <span className="font-label text-label-sm text-on-surface-variant">
                        Interactive Canvas Layer
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 flex flex-col justify-between gap-5 flex-1">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-secondary">
                      {chillbaby.company}
                    </span>
                    <span className="rounded-full bg-secondary-container text-on-secondary-container px-2.5 py-0.5 font-label text-label-sm">
                      {chillbaby.badge}
                    </span>
                  </div>
                  <h3 className="font-headline text-headline-md text-on-surface">
                    {chillbaby.shortTitle}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {chillbaby.summary}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {chillbaby.tech.map((t) => (
                      <span
                        key={t.name}
                        className={`rounded-full bg-surface-container-high border border-outline-variant px-3 py-1 font-label text-label-sm ${
                          t.accentClass || 'text-on-surface'
                        }`}
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onSelectProject('chillbaby')}
                    className="inline-flex items-center gap-2 text-primary font-body text-label-lg hover:text-cyan-highlight transition-colors whitespace-nowrap"
                  >
                    <span>View Details</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </article>
          )}

          {/* Project 3: Royal Stamp */}
          {showRoyalStamp && (
            <article className="snap-start shrink-0 w-[90vw] sm:w-[440px] lg:w-[470px] group rounded-xl bg-surface-container border border-outline-variant overflow-hidden flex flex-col justify-between transition-colors duration-showcase hover:border-cyan-highlight">
              <div className="bg-surface-container-low p-4 sm:p-5 border-b border-outline-variant overflow-hidden">
                <div className="w-full rounded-lg bg-surface border border-outline-variant overflow-hidden transition-transform duration-showcase ease-showcase group-hover:scale-[1.02]">
                  <div className="px-4 py-2 bg-surface-container-high border-b border-outline-variant flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Royal Stamp · Verification
                    </span>
                    <span className="rounded-full bg-tertiary-container text-on-tertiary-container px-2.5 py-0.5 font-label text-label-sm whitespace-nowrap">
                      TypeScript
                    </span>
                  </div>
                  <div className="p-4 grid grid-cols-12 gap-3">
                    <div className="col-span-5 rounded bg-surface-container p-3 border border-outline-variant flex flex-col gap-2">
                      <div className="flex items-center gap-1.5 text-cyan-highlight font-label text-label-sm">
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          folder
                        </span>
                        <span>Verified Docs</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-on-surface-variant font-label text-label-sm">
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          folder_open
                        </span>
                        <span>Pending Review</span>
                      </div>
                    </div>
                    <div className="col-span-7 rounded bg-surface-container p-3 border border-outline-variant flex flex-col items-center justify-center gap-1.5 text-center">
                      <span
                        className="material-symbols-outlined text-primary text-headline-md"
                        aria-hidden="true"
                      >
                        upload_file
                      </span>
                      <span className="font-label text-label-sm text-on-surface">
                        Upload &amp; Preview
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 flex flex-col justify-between gap-5 flex-1">
                <div className="flex flex-col gap-3">
                  <span className="font-label text-label-sm text-cyan-highlight">
                    {royalstamp.company}
                  </span>
                  <h3 className="font-headline text-headline-md text-on-surface">
                    {royalstamp.shortTitle}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {royalstamp.summary}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {royalstamp.tech.map((t) => (
                      <span
                        key={t.name}
                        className={`rounded-full bg-surface-container-high border border-outline-variant px-3 py-1 font-label text-label-sm ${
                          t.accentClass || 'text-on-surface'
                        }`}
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onSelectProject('royalstamp')}
                    className="inline-flex items-center gap-2 text-primary font-body text-label-lg hover:text-cyan-highlight transition-colors whitespace-nowrap"
                  >
                    <span>View Details</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </article>
          )}

          {/* Project 4: GoWash & Poligrow Foods */}
          {showGoWash && (
            <article className="snap-start shrink-0 w-[90vw] sm:w-[460px] lg:w-[500px] group rounded-xl bg-surface-container border border-outline-variant overflow-hidden flex flex-col justify-between transition-colors duration-showcase hover:border-primary">
              <div className="bg-surface-container-low p-4 sm:p-5 border-b border-outline-variant overflow-hidden">
                <div className="w-full rounded-lg bg-surface border border-outline-variant overflow-hidden transition-transform duration-showcase ease-showcase group-hover:scale-[1.02]">
                  <div className="px-4 py-2 bg-surface-container-high border-b border-outline-variant flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Local Multi-Branch Admin &amp; Order SPA
                    </span>
                    <span className="font-label text-label-sm text-primary whitespace-nowrap">
                      Responsive SPA
                    </span>
                  </div>
                  <div className="p-4 grid grid-cols-3 gap-2.5">
                    <div className="rounded bg-surface-container p-2.5 border border-outline-variant flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary">GoWash</span>
                      <span className="font-body text-body-sm text-on-surface">Branch Ops</span>
                    </div>
                    <div className="rounded bg-surface-container p-2.5 border border-outline-variant flex flex-col gap-1">
                      <span className="font-label text-label-sm text-cyan-highlight">
                        Poligrow
                      </span>
                      <span className="font-body text-body-sm text-on-surface">Catalog</span>
                    </div>
                    <div className="rounded bg-surface-container p-2.5 border border-outline-variant flex flex-col gap-1">
                      <span className="font-label text-label-sm text-secondary">Orders</span>
                      <span className="font-body text-body-sm text-on-surface">Tracking</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 flex flex-col justify-between gap-5 flex-1">
                <div className="flex flex-col gap-3">
                  <span className="font-label text-label-sm text-primary">{gowash.company}</span>
                  <h3 className="font-headline text-headline-md text-on-surface">
                    {gowash.shortTitle}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">{gowash.summary}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {gowash.tech.map((t) => (
                      <span
                        key={t.name}
                        className="rounded-full bg-surface-container-high border border-outline-variant px-3 py-1 font-label text-label-sm text-on-surface"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onSelectProject('gowash')}
                    className="inline-flex items-center gap-2 text-primary font-body text-label-lg hover:text-cyan-highlight transition-colors whitespace-nowrap"
                  >
                    <span>View Details</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
