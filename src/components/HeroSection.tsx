import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CORE_STACK } from '../data/portfolioData';

interface HeroSectionProps {
  onNavigateSection: (sectionId: string) => void;
}

const HERO_IMAGE_SRC = '/src/assets/images/hero_abstract_3d_1796231112645.jpg';

const SLIDING_CAPABILITIES = [
  { label: 'React.js Architecture', detail: '6+ Years Production' },
  { label: 'TypeScript & Redux Toolkit', detail: 'Predictable State' },
  { label: 'Socket.IO Real-Time UI', detail: 'Live Event Sync' },
  { label: 'Konva.js Canvas Studio', detail: 'Interactive Vector Editor' },
  { label: 'Performance Optimization', detail: 'Lazy Loading & Memoization' },
  { label: 'RESTful API Integration', detail: 'Reduced Redundant Calls' },
  { label: 'Cross-Browser Craft', detail: 'Mobile · Tablet · Desktop' },
];

export default function HeroSection({ onNavigateSection }: HeroSectionProps) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const [tiltTransform, setTiltTransform] = useState(
    'perspective(900px) rotateX(0deg) rotateY(0deg)'
  );
  const [imgError, setImgError] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }
    const rect = tiltRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTiltTransform(
      `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`
    );
  };

  const handleMouseLeave = () => {
    setTiltTransform('perspective(900px) rotateX(0deg) rotateY(0deg)');
  };

  return (
    <section
      id="home"
      className="relative pt-24 pb-12 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-20 bg-grid-pattern hero-glow border-b border-outline-variant/40 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Typography & CTAs */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col items-center text-center lg:items-start lg:text-left gap-6"
          >
            {/* Professional Badge */}
            <div className="inline-flex items-center gap-2 rounded-full bg-surface-container border border-outline-variant px-4 py-1.5 font-label text-label-md text-cyan-highlight">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                terminal
              </span>
              <span>Senior React.js Developer · Hyderabad, India</span>
            </div>

            {/* Name & Main Headline */}
            <div className="flex flex-col gap-3">
              <p className="font-title text-title-md sm:text-title-lg text-violet-accent">
                Kagitha Dumani Venkatesh
              </p>
              <h1 className="font-headline text-display-xl-mobile sm:text-display-lg lg:text-display-xl text-on-surface text-balance">
                Building Digital Experiences That Make an{' '}
                <span className="text-primary italic">Impact.</span>
              </h1>
            </div>

            {/* Supporting Text */}
            <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant max-w-prose text-pretty">
              6+ years of crafting scalable, responsive, and high-performance web experiences with
              modern frontend technologies.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 w-full sm:w-auto pt-2">
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('projects');
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-body text-label-lg whitespace-nowrap shrink-0 transition-transform duration-micro ease-micro hover:-translate-y-0.5 hover:bg-cyan-highlight hover:text-on-tertiary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-highlight"
              >
                <span>Explore My Work</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_downward
                </span>
              </a>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('contact');
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-container-high text-on-surface border border-outline-variant px-6 py-3 font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-micro ease-micro hover:border-primary hover:bg-surface-container-highest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Let&apos;s Connect</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  mail
                </span>
              </a>

              <a
                href="/assets/aistudio/Venkat_Senior_React_Developer_Resume_0a40ce38.pdf"
                download="Kagitha_Dumani_Venkatesh_Resume.pdf"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-on-surface text-surface px-6 py-3 font-body text-label-lg whitespace-nowrap shrink-0 transition-transform duration-micro ease-micro hover:-translate-y-0.5 hover:bg-secondary hover:text-on-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Download Resume</span>
              </a>
            </div>

            {/* Core Stack Strip */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-2">
              {CORE_STACK.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-surface-container border border-outline-variant px-3 py-1 font-label text-label-sm text-on-surface-variant"
                >
                  {tech}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right Column: 3D-Inspired Visual & Interactive Tilt Frame */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative flex justify-center"
          >
            <div
              ref={tiltRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{ transform: tiltTransform }}
              className="relative w-full max-w-md lg:max-w-none rounded-xl bg-surface-container border border-outline-variant p-3 transition-transform duration-showcase ease-showcase shadow-lg"
            >
              <div className="relative overflow-hidden rounded-lg aspect-square bg-surface-container-low">
                {!imgError ? (
                  <img
                    src={HERO_IMAGE_SRC}
                    alt="Abstract 3D geometric architecture representing modular frontend engineering"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-surface-container via-primary-container/30 to-secondary-container/30 p-6 text-center">
                    <span className="material-symbols-outlined text-display-lg text-cyan-highlight" aria-hidden="true">
                      deployed_code
                    </span>
                    <span className="font-headline text-title-lg text-on-surface">
                      Modular UI Architecture
                    </span>
                  </div>
                )}

                {/* Subtle bottom caption bar */}
                <div className="absolute inset-x-3 bottom-3 rounded-md bg-surface/90 backdrop-blur-md border border-outline-variant px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="material-symbols-outlined text-cyan-highlight text-title-lg"
                      aria-hidden="true"
                    >
                      architecture
                    </span>
                    <div>
                      <p className="font-label text-label-md text-on-surface">
                        Frontend Architecture
                      </p>
                      <p className="font-label text-label-sm text-on-surface-variant">
                        Component Systems · Performance
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-primary-container text-on-primary-container px-2.5 py-1 font-label text-label-sm whitespace-nowrap shrink-0">
                    6+ Yrs
                  </span>
                </div>
              </div>

              {/* Floating Technical Badges (Desktop) */}
              <div className="hidden xl:flex items-center gap-2 absolute -top-4 -right-4 rounded-full bg-surface-container border border-primary px-4 py-2 shadow-lg animate-float-slow">
                <span
                  className="material-symbols-outlined text-primary text-body-md"
                  aria-hidden="true"
                >
                  speed
                </span>
                <span className="font-label text-label-sm text-on-surface whitespace-nowrap">
                  Lazy Loading &amp; Memoization
                </span>
              </div>

              <div className="hidden xl:flex items-center gap-2 absolute -left-6 top-1/3 rounded-full bg-surface-container border border-secondary px-4 py-2 shadow-lg animate-float-delayed">
                <span
                  className="material-symbols-outlined text-secondary text-body-md"
                  aria-hidden="true"
                >
                  hub
                </span>
                <span className="font-label text-label-sm text-on-surface whitespace-nowrap">
                  Real-Time Socket.IO
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <div className="mt-10 lg:mt-14 flex justify-center">
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('about');
            }}
            aria-label="Scroll to About section"
            className="inline-flex flex-col items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors duration-micro"
          >
            <span className="font-label text-label-sm">Scroll to explore</span>
            <span className="material-symbols-outlined text-title-lg animate-bounce" aria-hidden="true">
              keyboard_arrow_down
            </span>
          </a>
        </div>
      </div>

      {/* Sliding Capabilities Ribbon */}
      <div className="mt-10 border-t border-outline-variant/60 bg-surface-container-low/70 py-4 overflow-hidden">
        <div className="flex w-max animate-marquee gap-4">
          {[...SLIDING_CAPABILITIES, ...SLIDING_CAPABILITIES].map((cap, idx) => (
            <div
              key={`${cap.label}-${idx}`}
              className="rounded-lg bg-surface-container border border-outline-variant px-4 py-2.5 flex items-center gap-3 shrink-0"
            >
              <span className="font-title text-label-lg text-on-surface whitespace-nowrap">
                {cap.label}
              </span>
              <span aria-hidden="true" className="text-outline">
                ·
              </span>
              <span className="font-label text-label-sm text-secondary whitespace-nowrap">
                {cap.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
