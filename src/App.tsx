import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import EngineeringLabSection from './components/EngineeringLabSection';
import ExperienceSection from './components/ExperienceSection';
import ExperienceTimelinePage from './components/ExperienceTimelinePage';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import Navbar, { type PageView, type ThemeMode } from './components/Navbar';
import OwnerManagerModal from './components/OwnerManagerModal';
import ProjectModal from './components/ProjectModal';
import ProjectsSection from './components/ProjectsSection';
import ReviewsSection from './components/ReviewsSection';
import ServicesAndEducation from './components/ServicesAndEducation';
import SkillsSection from './components/SkillsSection';
import type { ProjectId } from './data/portfolioData';

export default function App() {
  const [currentView, setCurrentView] = useState<PageView>('portfolio');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [selectedProjectId, setSelectedProjectId] = useState<ProjectId | null>(null);
  const [ownerModalOpen, setOwnerModalOpen] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('owner') === '1' || window.location.hash === '#owner';
  });
  const [reviewsRefreshKey, setReviewsRefreshKey] = useState(0);
  const [theme, setTheme] = useState<ThemeMode>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('vk-portfolio-theme', theme);
    } catch {
      // Ignore storage access restrictions
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    requestAnimationFrame(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }, []);

  const handleNavigate = useCallback(
    (view: PageView, sectionId?: string) => {
      if (view === 'timeline') {
        setCurrentView('timeline');
        setActiveSection('experience');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const targetSection = sectionId || 'home';
      if (currentView !== 'portfolio') {
        setCurrentView('portfolio');
        setActiveSection(targetSection);
        setTimeout(() => scrollToSection(targetSection), 50);
      } else {
        setActiveSection(targetSection);
        scrollToSection(targetSection);
      }
    },
    [currentView, scrollToSection]
  );

  // Track active section on scroll when viewing the main portfolio
  useEffect(() => {
    if (currentView !== 'portfolio') return;

    const sections = document.querySelectorAll('section[id]');
    if (!('IntersectionObserver' in window) || sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            if (id) setActiveSection(id);
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [currentView]);

  // Subtle desktop mouse-follow spotlight (respects reduced motion & fine pointer)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReduced || !finePointer) return;

    const glowColor =
      theme === 'dark' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(217, 119, 6, 0.06)';

    const handleMouseMove = (e: MouseEvent) => {
      const el = cursorGlowRef.current;
      if (!el) return;
      el.style.opacity = '1';
      el.style.background = `radial-gradient(420px circle at ${e.clientX}px ${e.clientY}px, ${glowColor}, transparent 65%)`;
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [theme]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col overflow-x-hidden relative bg-surface text-on-surface transition-colors duration-showcase">
        {/* Subtle Custom Cursor Spotlight (Desktop pointer only) */}
        <div
          ref={cursorGlowRef}
          id="cursor-glow"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 opacity-0 transition-opacity duration-300 hidden lg:block"
        />

        <Navbar
          currentView={currentView}
          activeSection={activeSection}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={handleNavigate}
        />

        {currentView === 'portfolio' ? (
          <main className="flex-1">
            <HeroSection onNavigateSection={(id) => handleNavigate('portfolio', id)} />
            <AboutSection />
            <SkillsSection />
            <ExperienceSection onOpenTimelinePage={() => handleNavigate('timeline')} />
            <ProjectsSection onSelectProject={setSelectedProjectId} />
            <EngineeringLabSection />
            <ServicesAndEducation />
            <ReviewsSection refreshSignal={reviewsRefreshKey} />
            <ContactSection />
          </main>
        ) : (
          <ExperienceTimelinePage onBackToPortfolio={() => handleNavigate('portfolio', 'home')} />
        )}

        <Footer
          currentView={currentView}
          onNavigate={handleNavigate}
          onOpenOwnerConsole={() => setOwnerModalOpen(true)}
        />

        <ProjectModal
          projectId={selectedProjectId}
          onClose={() => setSelectedProjectId(null)}
        />

        <OwnerManagerModal
          open={ownerModalOpen}
          onClose={() => setOwnerModalOpen(false)}
          onReviewsUpdated={() => setReviewsRefreshKey((k) => k + 1)}
        />
      </div>
    </MotionConfig>
  );
}
