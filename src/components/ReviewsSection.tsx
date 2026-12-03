import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export interface PublicReview {
  id: string;
  name: string;
  roleCompany: string;
  rating: number;
  quote: string;
  submittedAt: string;
}

interface FormLinkInfo {
  connected: boolean;
  formTitle: string | null;
  responderUri: string | null;
}

interface ReviewsSectionProps {
  refreshSignal?: number;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getFirstName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts[0] || fullName;
}

function toEmbeddedGoogleFormUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
    parsed.searchParams.set('embedded', 'true');
    return parsed.toString();
  } catch {
    return null;
  }
}

export default function ReviewsSection({ refreshSignal = 0 }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [formLink, setFormLink] = useState<FormLinkInfo>({
    connected: false,
    formTitle: null,
    responderUri: null,
  });
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const loadReviews = useCallback(async () => {
    try {
      const res = await fetch('/api/reviews');
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data.reviews) ? data.reviews : [];
      setReviews(list);
      if (data.formLink) {
        setFormLink(data.formLink);
      }
      setActiveIndex((prev) => (list.length > 0 ? Math.min(prev, list.length - 1) : 0));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews, refreshSignal]);

  useEffect(() => {
    if (!addModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAddModalOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [addModalOpen]);

  const activeReview = reviews[activeIndex] || null;
  const embeddedFormUrl =
    formLink.connected && formLink.responderUri
      ? toEmbeddedGoogleFormUrl(formLink.responderUri)
      : null;

  return (
    <section
      id="reviews"
      className="py-16 sm:py-24 lg:py-28 bg-surface border-b border-outline-variant/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-warning uppercase tracking-wider">
              Kind Words
            </span>
            <h2 className="font-headline text-headline-lg-mobile sm:text-display-lg text-on-surface">
              What people <span className="italic text-warning">say.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-surface-container border border-outline-variant px-5 py-2.5 font-body text-label-lg text-on-surface hover:border-warning hover:text-warning transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Add Your Review</span>
            </button>
          </div>
        </div>

        {/* Main Featured Testimonial Display */}
        {loading ? (
          <div className="rounded-xl bg-surface-container border border-outline-variant p-8 text-center font-body text-body-md text-on-surface-variant">
            Loading approved reviews...
          </div>
        ) : !activeReview ? (
          <div className="rounded-xl bg-surface-container border border-outline-variant p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-xl">
              <p className="font-title text-title-lg text-on-surface">
                Share Your Feedback via Google Forms
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                Collaborators and clients can submit reviews directly through Google Forms.
                Approved testimonials will appear right here.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {formLink.connected && formLink.responderUri ? (
                <a
                  href={formLink.responderUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-body text-label-lg hover:bg-cyan-highlight hover:text-on-tertiary transition-colors whitespace-nowrap"
                >
                  <span>Open Google Form</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    open_in_new
                  </span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-body text-label-lg hover:bg-cyan-highlight hover:text-on-tertiary transition-colors whitespace-nowrap"
                >
                  <span>Submit via Google Form</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Sliding Quote Card */}
            <div className="overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={activeReview.id}
                  initial={{ opacity: 0, x: slideDir * 36 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: slideDir * -36 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-xl bg-surface-container border border-outline-variant p-6 sm:p-10 flex flex-col gap-6 relative"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span
                      aria-hidden="true"
                      className="font-headline text-display-lg leading-none text-warning/50 select-none"
                    >
                      &ldquo;
                    </span>

                    {reviews.length > 1 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Previous review"
                          onClick={() => {
                            setSlideDir(-1);
                            setActiveIndex(
                              (prev) => (prev - 1 + reviews.length) % reviews.length
                            );
                          }}
                          className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:border-electric-blue transition-colors"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            chevron_left
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label="Next review"
                          onClick={() => {
                            setSlideDir(1);
                            setActiveIndex((prev) => (prev + 1) % reviews.length);
                          }}
                          className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:border-electric-blue transition-colors"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            chevron_right
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="font-body text-body-lg text-on-surface leading-relaxed max-w-4xl">
                    {activeReview.quote}
                  </p>

                  <div className="flex items-center gap-4 pt-2">
                    <div className="w-12 h-12 rounded-full bg-warning text-on-warning flex items-center justify-center font-headline font-bold text-title-md shrink-0">
                      {getInitials(activeReview.name)}
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <p className="font-title text-title-md text-on-surface">{activeReview.name}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {activeReview.roleCompany}
                      </p>
                      <div
                        className="flex items-center gap-0.5 text-warning text-body-sm pt-0.5"
                        aria-label={`${activeReview.rating} out of 5 stars`}
                      >
                        {Array.from({ length: activeReview.rating }).map((_, idx) => (
                          <span key={idx} aria-hidden="true">
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>

            {/* Pagination Indicator Dots */}
            {reviews.length > 1 && (
              <div className="flex items-center gap-2">
                {reviews.map((rev, idx) => (
                  <button
                    key={rev.id}
                    type="button"
                    aria-label={`Show review by ${rev.name}`}
                    onClick={() => {
                      setSlideDir(idx >= activeIndex ? 1 : -1);
                      setActiveIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeIndex
                        ? 'w-7 bg-warning'
                        : 'w-2 bg-outline-variant hover:bg-on-surface-variant'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Reviewer Quick-Select Cards */}
            <div className="flex flex-wrap items-center gap-3">
              {reviews.map((rev, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={rev.id}
                    type="button"
                    onClick={() => {
                      setSlideDir(idx >= activeIndex ? 1 : -1);
                      setActiveIndex(idx);
                    }}
                    className={`rounded-xl px-4 py-3 flex flex-col items-center gap-2 min-w-[92px] border transition-colors ${
                      isSelected
                        ? 'bg-surface-container-high border-warning text-on-surface'
                        : 'bg-surface-container border-outline-variant text-on-surface-variant hover:border-electric-blue hover:text-on-surface'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-label text-label-sm font-semibold ${
                        isSelected
                          ? 'bg-warning text-on-warning'
                          : 'bg-warning/20 text-warning'
                      }`}
                    >
                      {getInitials(rev.name)}
                    </div>
                    <span className="font-body text-body-sm whitespace-nowrap">
                      {getFirstName(rev.name)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Google Forms Review Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-review-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddModalOpen(false);
          }}
        >
          <div className="w-full max-w-2xl rounded-xl bg-surface-container border border-outline-variant p-6 sm:p-7 flex flex-col gap-5 shadow-2xl max-h-[90vh] overflow-hidden">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-label text-label-sm text-warning">Google Forms</span>
                <h3 id="add-review-title" className="font-headline text-headline-md text-on-surface">
                  Submit Your Review
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {formLink.connected && formLink.responderUri && (
                  <a
                    href={formLink.responderUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-sm hover:bg-cyan-highlight hover:text-on-tertiary transition-colors whitespace-nowrap"
                  >
                    <span>Open in New Tab</span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  aria-label="Close review modal"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:border-electric-blue"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            </div>

            {embeddedFormUrl ? (
              <div className="flex flex-col gap-3 flex-1 min-h-0">
                <p className="font-body text-body-sm text-on-surface-variant">
                  Submit your testimonial below via Google Forms. All responses go straight to
                  Kagitha Dumani Venkatesh&apos;s Google Forms account for review.
                </p>
                <div className="rounded-lg border border-outline-variant bg-surface overflow-hidden h-[58vh]">
                  <iframe
                    src={embeddedFormUrl}
                    title={formLink.formTitle || 'Portfolio Review Google Form'}
                    className="w-full h-full border-0"
                  >
                    Loading Google Form…
                  </iframe>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-surface-container-low border border-outline-variant p-6 flex flex-col gap-3 text-center">
                <span
                  className="material-symbols-outlined text-display-lg text-warning mx-auto"
                  aria-hidden="true"
                >
                  description
                </span>
                <p className="font-title text-title-md text-on-surface">
                  Google Form Not Linked Yet
                </p>
                <p className="font-body text-body-sm text-on-surface-variant max-w-md mx-auto">
                  The portfolio owner needs to connect their Google Form once via{' '}
                  <strong>Owner Sign-In</strong> in the footer so visitor submissions go directly to
                  their Google Forms account.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
