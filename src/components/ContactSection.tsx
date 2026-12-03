import { useState, type FormEvent } from 'react';
import { CONTACT_INFO } from '../data/portfolioData';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    text: string;
    gmailUrl?: string;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();
    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) return;

    setSubmitting(true);
    setSubmitStatus(null);

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      CONTACT_INFO.email
    )}&su=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(
      `Name: ${cleanName}\nEmail: ${cleanEmail}\n\n${cleanMessage}`
    )}`;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not send message. Please try again.');
      }

      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setSubmitStatus({
        type: 'success',
        text: `Message sent! Kagitha Dumani Venkatesh has received your inquiry regarding "${cleanSubject}".`,
        gmailUrl,
      });
    } catch (err) {
      setSubmitStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send message right now.',
        gmailUrl,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-24 lg:py-28 bg-surface-container-low contact-glow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Contact Details */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <span className="font-label text-label-md text-cyan-highlight">Get in Touch</span>
              <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface text-balance">
                Have an Interesting Project in Mind?
              </h2>
              <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant">
                Let&apos;s connect and build something meaningful together.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-md bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-3 transition-colors duration-micro hover:border-electric-blue">
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                    CONTACT_INFO.email
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 min-w-0 flex-1"
                >
                  <div className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      mail
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-label text-label-sm text-on-surface-variant">Email</p>
                    <p className="font-title text-title-md text-on-surface break-all">
                      {CONTACT_INFO.email}
                    </p>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high border border-outline-variant px-3 py-1.5 font-label text-label-sm text-on-surface-variant hover:text-cyan-highlight hover:border-electric-blue transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {copiedEmail ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <a
                href={CONTACT_INFO.phoneHref}
                className="rounded-md bg-surface-container border border-outline-variant p-4 flex items-center gap-4 transition-colors duration-micro hover:border-cyan-highlight"
              >
                <div className="w-11 h-11 rounded bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    call
                  </span>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Phone</p>
                  <p className="font-title text-title-md text-on-surface tabular-nums">
                    {CONTACT_INFO.phoneDisplay}
                  </p>
                </div>
              </a>

              <div className="rounded-md bg-surface-container border border-outline-variant p-4 flex items-center gap-4">
                <div className="w-11 h-11 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    location_on
                  </span>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Location</p>
                  <p className="font-title text-title-md text-on-surface">{CONTACT_INFO.location}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7">
            <form
              id="contact-form"
              onSubmit={handleSubmit}
              className="rounded-xl bg-surface-container border border-outline-variant p-6 sm:p-8 flex flex-col gap-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-on-surface">Name</span>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-electric-blue focus:ring-1 focus:ring-electric-blue focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-on-surface">Email</span>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    inputMode="email"
                    className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-electric-blue focus:ring-1 focus:ring-electric-blue focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface">Subject</span>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Role, project, or collaboration inquiry"
                  className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-electric-blue focus:ring-1 focus:ring-electric-blue focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface">Message</span>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your team, timeline, or frontend goals..."
                  className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-electric-blue focus:ring-1 focus:ring-electric-blue focus:outline-none"
                />
              </label>

              {submitStatus && (
                <div
                  role="status"
                  className={`rounded-md px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-body-sm border ${
                    submitStatus.type === 'success'
                      ? 'bg-primary-container/60 border-electric-blue/50 text-on-primary-container'
                      : 'bg-error/15 border-error/50 text-on-surface'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`material-symbols-outlined text-title-md shrink-0 ${
                        submitStatus.type === 'success' ? 'text-cyan-highlight' : 'text-error'
                      }`}
                      aria-hidden="true"
                    >
                      {submitStatus.type === 'success' ? 'check_circle' : 'error'}
                    </span>
                    <span>{submitStatus.text}</span>
                  </div>
                  {submitStatus.gmailUrl && (
                    <a
                      href={submitStatus.gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm text-cyan-highlight hover:underline whitespace-nowrap shrink-0"
                    >
                      Also send via Gmail →
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="font-body text-body-sm text-on-surface-variant">
                  Sends directly to Venkatesh&apos;s inbox ({CONTACT_INFO.email}).
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-body text-label-lg whitespace-nowrap shrink-0 transition-transform duration-micro hover:-translate-y-0.5 hover:bg-cyan-highlight hover:text-on-tertiary disabled:opacity-60"
                >
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    send
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
