import { motion } from 'motion/react';
import { EDUCATION_ITEMS, FOCUS_SERVICES } from '../data/portfolioData';

const SERVICE_ACCENT = {
  'electric-blue': {
    icon: 'text-electric-blue',
    hover: 'hover:border-electric-blue',
  },
  'violet-accent': {
    icon: 'text-violet-accent',
    hover: 'hover:border-violet-accent',
  },
  'cyan-highlight': {
    icon: 'text-cyan-highlight',
    hover: 'hover:border-cyan-highlight',
  },
};

export default function ServicesAndEducation() {
  return (
    <>
      {/* 6. WHAT I DO SECTION */}
      <section
        id="services"
        className="py-16 sm:py-24 lg:py-28 bg-surface-container-low border-b border-outline-variant/40 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-3"
          >
            <span className="font-label text-label-md text-electric-blue">Engineering Focus</span>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
              What I Bring to the Table
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FOCUS_SERVICES.map((service, idx) => {
              const style = SERVICE_ACCENT[service.accent];
              return (
                <motion.article
                  key={service.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`rounded-md bg-surface-container border border-outline-variant p-6 flex flex-col gap-3 transition-transform duration-micro hover:-translate-y-1 ${style.hover}`}
                >
                  <span
                    className={`material-symbols-outlined ${style.icon} text-headline-md`}
                    aria-hidden="true"
                  >
                    {service.icon}
                  </span>
                  <h3 className="font-title text-title-lg text-on-surface">{service.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {service.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. EDUCATION SECTION */}
      <section id="education" className="py-16 sm:py-20 bg-surface border-b border-outline-variant/40 overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-electric-blue">
              Academic Background
            </span>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
              Education
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {EDUCATION_ITEMS.map((edu, idx) => (
              <motion.article
                key={edu.degree}
                initial={{ opacity: 0, x: idx === 0 ? -24 : 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-lg bg-surface-container border border-outline-variant p-6 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`material-symbols-outlined text-headline-md ${
                      edu.accent === 'electric-blue' ? 'text-electric-blue' : 'text-violet-accent'
                    }`}
                    aria-hidden="true"
                  >
                    {edu.icon}
                  </span>
                  <span
                    className={`rounded-full bg-surface-container-high border border-outline-variant px-3 py-1 font-label text-label-sm tabular-nums ${
                      edu.accent === 'electric-blue'
                        ? 'text-cyan-highlight'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {edu.year}
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-on-surface">{edu.degree}</h3>
                <p className="font-body text-body-md text-on-surface-variant">{edu.institution}</p>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {edu.affiliation}
                </span>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
