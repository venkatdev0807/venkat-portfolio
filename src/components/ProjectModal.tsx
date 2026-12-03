import { useEffect } from 'react';
import { PROJECTS, type ProjectId } from '../data/portfolioData';

interface ProjectModalProps {
  projectId: ProjectId | null;
  onClose: () => void;
}

export default function ProjectModal({ projectId, onClose }: ProjectModalProps) {
  const project = projectId ? PROJECTS[projectId] : null;

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      id="project-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-2xl rounded-xl bg-surface-container border border-outline-variant p-6 sm:p-8 flex flex-col gap-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-cyan-highlight">{project.company}</span>
            <h3 id="modal-title" className="font-headline text-headline-md text-on-surface">
              {project.title}
            </h3>
          </div>
          <button
            id="modal-close"
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:border-electric-blue shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <p className="font-body text-body-md text-on-surface-variant">{project.desc}</p>

        <div className="flex flex-col gap-2">
          <p className="font-label text-label-md text-on-surface">Key Features</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-body-sm text-on-surface-variant">
            {project.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2">
                <span
                  className="material-symbols-outlined text-cyan-highlight text-body-md shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-outline-variant">
          {project.tech.map((t) => (
            <span
              key={t.name}
              className="rounded-full bg-surface-container-high border border-outline-variant px-3 py-1 font-label text-label-sm text-on-surface"
            >
              {t.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
