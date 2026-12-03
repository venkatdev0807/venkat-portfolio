import { useEffect, useState } from 'react';

export type PageView = 'portfolio' | 'timeline';
export type ThemeMode = 'dark' | 'light';

interface NavbarProps {
  currentView: PageView;
  activeSection: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (view: PageView, sectionId?: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'Live Lab' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({
  currentView,
  activeSection,
  theme,
  onToggleTheme,
  onNavigate,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    if (id === 'experience' && currentView === 'timeline') {
      onNavigate('timeline', 'timeline');
      return;
    }
    onNavigate('portfolio', id);
  };

  const isNavActive = (id: string) => {
    if (currentView === 'timeline') {
      return id === 'experience';
    }
    return activeSection === id;
  };

  const headerClass =
    currentView === 'timeline' || scrolled
      ? 'bg-surface/85 backdrop-blur-xl border-outline-variant'
      : 'border-transparent';

  return (
    <header
      id="navbar"
      className={`fixed top-0 inset-x-0 z-50 border-b transition-colors duration-showcase ease-showcase ${headerClass}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Left: Personal Logo / VK Monogram */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="inline-flex items-center gap-3 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-highlight rounded shrink-0"
        >
          <div className="w-10 h-10 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center group-hover:border-primary transition-colors duration-micro">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 6L8.5 18L13 6"
                className="stroke-primary"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14.5 6V18M14.5 12L20 6M16.5 10L20 18"
                className="stroke-secondary"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="font-title text-title-md text-on-surface leading-none whitespace-nowrap">
              Venkatesh
            </span>
            <span className="font-label text-label-sm text-on-surface-variant whitespace-nowrap">
              Senior React.js Dev
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`nav-link font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-micro py-1 ${
                  active
                    ? 'active text-cyan-highlight'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right: Theme Toggle + CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container text-on-surface border border-outline-variant transition-colors duration-micro hover:border-primary hover:text-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('contact');
            }}
            className="hidden sm:inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 font-body text-label-lg whitespace-nowrap shrink-0 transition-transform duration-micro ease-micro hover:-translate-y-0.5 hover:bg-cyan-highlight hover:text-on-tertiary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-highlight"
          >
            <span>Let&apos;s Talk</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_outward
            </span>
          </a>

          <button
            id="mobile-menu-toggle"
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container text-on-surface border border-outline-variant transition-colors duration-micro ease-micro hover:border-primary hover:text-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden bg-surface-container-low/95 backdrop-blur-xl border-b border-outline-variant"
        >
          <nav aria-label="Mobile navigation" className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`flex items-center justify-between px-4 py-3 rounded font-body text-body-md ${
                    active
                      ? 'bg-surface-container text-on-surface'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`material-symbols-outlined text-body-md ${
                      active ? 'text-cyan-highlight' : ''
                    }`}
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </a>
              );
            })}
            <div className="pt-3">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('contact');
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-body text-label-lg"
              >
                <span>Let&apos;s Talk</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_outward
                </span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
