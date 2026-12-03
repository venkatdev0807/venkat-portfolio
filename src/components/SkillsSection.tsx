import { useState } from 'react';
import { motion } from 'motion/react';
import {
  SKILL_FILTERS,
  SKILL_GROUPS,
  type SkillCategoryFilter,
} from '../data/portfolioData';

export default function SkillsSection() {
  const [activeFilter, setActiveFilter] = useState<SkillCategoryFilter>('all');

  const visibleGroups = SKILL_GROUPS.filter(
    (group) => activeFilter === 'all' || group.category === activeFilter
  );

  return (
    <section
      id="skills"
      className="py-16 sm:py-24 lg:py-28 bg-surface border-b border-outline-variant/40 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-electric-blue">Core Capabilities</span>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
              My Technical Arsenal
            </h2>
          </div>

          {/* Interactive Category Filter Pills */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter technical skills by category"
          >
            {SKILL_FILTERS.map((filter) => {
              const isSelected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`rounded-full px-4 py-2 font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-micro ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-electric-blue'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sliding Category Bento Grid */}
        <div id="skills-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleGroups.map((group, idx) => (
            <motion.article
              key={group.id}
              initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.42,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`rounded-lg bg-surface-container border border-outline-variant p-6 flex flex-col gap-5 transition-colors duration-showcase ${group.hoverBorderClass}`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${group.iconWrapperClass}`}
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {group.icon}
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-on-surface">{group.title}</h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill.name}
                    className={`rounded-full bg-surface-container-high border border-outline-variant px-3.5 py-1.5 font-label text-label-md transition-colors ${
                      skill.highlight === 'cyan'
                        ? 'text-cyan-highlight hover:border-cyan-highlight'
                        : `text-on-surface ${group.hoverBorderClass}`
                    }`}
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
