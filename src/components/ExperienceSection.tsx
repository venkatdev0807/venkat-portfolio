import { motion } from 'motion/react';
import { EXPERIENCE_ROLES } from '../data/portfolioData';

interface ExperienceSectionProps {
  onOpenTimelinePage: () => void;
}

const ACCENT_MAP = {
  'electric-blue': {
    dot: 'bg-electric-blue',
    cardHover: 'hover:border-electric-blue',
    companyText: 'text-cyan-highlight',
    checkIcon: 'text-electric-blue',
    badgeClass: 'bg-primary-container text-on-primary-container',
  },
  'violet-accent': {
    dot: 'bg-violet-accent',
    cardHover: 'hover:border-violet-accent',
    companyText: 'text-violet-accent',
    checkIcon: 'text-violet-accent',
    badgeClass: 'bg-surface-container-high border border-outline-variant text-on-surface-variant',
  },
  'cyan-highlight': {
    dot: 'bg-cyan-highlight',
    cardHover: 'hover:border-cyan-highlight',
    companyText: 'text-cyan-highlight',
    checkIcon: 'text-cyan-highlight',
    badgeClass: 'bg-surface-container-high border border-outline-variant text-on-surface-variant',
  },
};

export default function ExperienceSection({ onOpenTimelinePage }: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      className="py-16 sm:py-24 lg:py-28 bg-surface-container-low border-b border-outline-variant/40 overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-electric-blue">Career Timeline</span>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
              My Professional Journey
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenTimelinePage}
            className="self-start sm:self-auto inline-flex items-center justify-center gap-2 rounded-full bg-surface-container-high text-on-surface border border-outline-variant px-5 py-2.5 font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-micro hover:border-electric-blue hover:text-cyan-highlight"
          >
            <span>Detailed Timeline View</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_outward
            </span>
          </button>
        </div>

        {/* Vertical Timeline with Sliding Cards */}
        <div className="relative pl-6 sm:pl-10 flex flex-col gap-8">
          {/* Vertical Connector Line */}
          <div
            className="absolute left-2 sm:left-3.5 top-2 bottom-2 w-0.5 bg-outline-variant"
            aria-hidden="true"
          />

          {EXPERIENCE_ROLES.map((role, idx) => {
            const styles = ACCENT_MAP[role.accentColor];
            return (
              <motion.article
                key={role.id}
                initial={{ opacity: 0, x: 28 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative"
              >
                <div
                  className={`absolute -left-6 sm:-left-9 top-6 w-4 h-4 rounded-full ${styles.dot} border-4 border-surface-container-low`}
                  aria-hidden="true"
                />
                <div
                  className={`rounded-lg bg-surface-container border border-outline-variant p-6 sm:p-8 flex flex-col gap-4 transition-colors duration-showcase ${styles.cardHover}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-headline text-headline-md text-on-surface">
                        {role.title}
                      </h3>
                      <p className={`font-title text-title-md ${styles.companyText}`}>
                        {role.company}
                      </p>
                    </div>
                    <span
                      className={`self-start sm:self-center rounded-full px-3.5 py-1 font-label text-label-sm tabular-nums whitespace-nowrap ${styles.badgeClass}`}
                    >
                      {role.period}
                    </span>
                  </div>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-body-sm sm:text-body-md text-on-surface-variant">
                    {role.responsibilities.map((resp) => (
                      <li key={resp} className="flex items-start gap-2.5">
                        <span
                          className={`material-symbols-outlined ${styles.checkIcon} text-body-lg shrink-0 mt-0.5`}
                          aria-hidden="true"
                        >
                          check_circle
                        </span>
                        <span>{resp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
