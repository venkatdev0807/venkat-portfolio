import type { PageView } from './Navbar';

interface FooterProps {
  currentView: PageView;
  onNavigate: (view: PageView, sectionId?: string) => void;
  onOpenOwnerConsole: () => void;
}

const FOOTER_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'Live Lab' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
];

export default function Footer({ currentView, onNavigate, onOpenOwnerConsole }: FooterProps) {
  const handleBackToTop = () => {
    if (currentView === 'timeline') {
      onNavigate('timeline', 'timeline');
    } else {
      onNavigate('portfolio', 'home');
    }
  };

  return (
    <footer className="bg-surface border-t border-outline-variant py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <p className="font-headline text-headline-md text-on-surface">
              Kagitha Dumani Venkatesh
            </p>
            <p className="font-label text-label-md text-cyan-highlight">Senior React.js Developer</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Crafting modern digital experiences with passion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {FOOTER_LINKS.map((link) => {
              const isExperienceTimeline = currentView === 'timeline' && link.id === 'experience';
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (link.id === 'experience' && currentView === 'timeline') {
                      onNavigate('timeline', 'timeline');
                    } else {
                      onNavigate('portfolio', link.id);
                    }
                  }}
                  className={`font-body text-body-sm transition-colors whitespace-nowrap ${
                    isExperienceTimeline
                      ? 'text-cyan-highlight'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>
        </div>

        <div className="pt-6 border-t border-outline-variant/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4">
            <p className="font-label text-label-sm text-on-surface-variant">
              © 2026 Kagitha Dumani Venkatesh. All rights reserved.
            </p>
            <button
              type="button"
              onClick={onOpenOwnerConsole}
              className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant/60 hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                lock
              </span>
              <span>Owner Sign-In</span>
            </button>
          </div>
          <button
            type="button"
            onClick={handleBackToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-2 rounded-full bg-surface-container border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-electric-blue hover:text-cyan-highlight transition-colors duration-micro whitespace-nowrap"
          >
            <span>Back to top</span>
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              arrow_upward
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
