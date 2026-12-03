import { useState } from 'react';
import { motion } from 'motion/react';
import { ABOUT_HIGHLIGHTS } from '../data/portfolioData';

const ABOUT_IMAGE_SRC = '/src/assets/images/about_visual_panel_1796231113713.jpg';

export default function AboutSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="about"
      className="py-16 sm:py-24 lg:py-28 bg-surface-container-low border-b border-outline-variant/40 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Visual Panel */}
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-xl bg-surface-container border border-outline-variant p-3 shadow-sm">
              <div className="overflow-hidden rounded-lg aspect-[4/3] bg-surface">
                {!imgError ? (
                  <img
                    src={ABOUT_IMAGE_SRC}
                    alt="Minimalist futuristic dark-mode architectural layers representing scalable UI engineering"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-surface-container via-tertiary-container/30 to-primary-container/30 p-6 text-center">
                    <span
                      className="material-symbols-outlined text-display-lg text-primary"
                      aria-hidden="true"
                    >
                      layers
                    </span>
                    <span className="font-headline text-title-lg text-on-surface">
                      Scalable UI Layers
                    </span>
                  </div>
                )}
              </div>

              <div className="p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-cyan-highlight">
                    Kagitha Dumani Venkatesh
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Hyderabad, India
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Senior React.js Developer focused on clean component architecture, state
                  predictability, and smooth user experiences.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Content & Sliding Bento Highlights */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-4"
            >
              <span className="font-label text-label-md text-electric-blue">About Me</span>
              <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface text-balance">
                More Than Just Writing Code.
              </h2>
              <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant text-pretty">
                Senior React.js Developer with 6+ years of experience building web applications
                using React.js, JavaScript, TypeScript, and Redux Toolkit. Experienced in leading
                frontend development, organizing reusable components, and integrating RESTful APIs.
                Skilled in improving performance through lazy loading, reducing redundant API calls,
                and preventing unnecessary re-renders, while collaborating closely with design and
                backend teams.
              </p>
            </motion.div>

            {/* Staggered Sliding Bento Information Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ABOUT_HIGHLIGHTS.map((item, idx) => (
                <motion.article
                  key={item.title}
                  initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col gap-2 transition-colors duration-showcase ${item.hoverBorderClass}`}
                >
                  <div className={`flex items-center gap-2.5 ${item.accentClass}`}>
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {item.icon}
                    </span>
                    <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {item.description}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
