import { useCallback, useEffect, useState } from 'react';
import {
  getAccessToken,
  getCurrentIdToken,
  getCurrentUser,
  getOAuthClientId,
  getProjectId,
  googleSignIn,
  initAuth,
  logout,
} from '../services/firebaseAuth';
import {
  createReviewGoogleForm,
  fetchFormResponses,
  inspectGoogleForm,
  type LinkedGoogleForm,
} from '../services/googleForms';

export interface OwnerReviewItem {
  id: string;
  source: 'google_form' | 'direct';
  responseId?: string;
  name: string;
  roleCompany: string;
  rating: number;
  quote: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  updatedAt: string;
}

export interface OwnerContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

interface OwnerManagerModalProps {
  open: boolean;
  onClose: () => void;
  onReviewsUpdated: () => void;
}

type ConfirmAction =
  | {
      kind: 'review_status';
      review: OwnerReviewItem;
      nextStatus: 'approved' | 'rejected' | 'pending';
    }
  | {
      kind: 'delete_message';
      msg: OwnerContactMessage;
    };

export default function OwnerManagerModal({
  open,
  onClose,
  onReviewsUpdated,
}: OwnerManagerModalProps) {
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [hasWorkspaceToken, setHasWorkspaceToken] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'reviews' | 'inbox'>('reviews');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>(
    'pending'
  );

  const [formConfig, setFormConfig] = useState<LinkedGoogleForm | null>(null);
  const [formInput, setFormInput] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [sheetInput, setSheetInput] = useState('');
  const [ownerKeyInput, setOwnerKeyInput] = useState('');
  const [localAccessKey, setLocalAccessKey] = useState<string | null>(null);
  const [reviews, setReviews] = useState<OwnerReviewItem[]>([]);
  const [messages, setMessages] = useState<OwnerContactMessage[]>([]);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedOrigin, setCopiedOrigin] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);

  const getBearerToken = useCallback(async () => {
    if (localAccessKey) return `key:${localAccessKey}`;
    return getCurrentIdToken();
  }, [localAccessKey]);

  const loadDashboard = useCallback(
    async (explicitToken?: string) => {
      const idToken = explicitToken || (await getBearerToken());
      if (!idToken) return;
      setErrorMsg(null);

      const res = await fetch('/api/owner/dashboard', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(
            'Backend API (/api/owner/dashboard) returned 404. Redeploy with /api enabled or run via npm run dev.'
          );
        }
        throw new Error(data.error || 'Unable to load owner dashboard.');
      }
      setFormConfig(data.formConfig || null);
      const nextSheet = typeof data.sheetUrl === 'string' ? data.sheetUrl : '';
      setSheetUrl(nextSheet);
      setSheetInput(nextSheet);
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
    },
    [getBearerToken]
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setSignedInEmail(user.email || null);
        setHasWorkspaceToken(Boolean(getAccessToken()));
      },
      () => {
        const current = getCurrentUser();
        setSignedInEmail(current?.email || null);
        setHasWorkspaceToken(Boolean(getAccessToken()));
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!open) return;
    const current = getCurrentUser();
    if (current) {
      setSignedInEmail(current.email || null);
      setHasWorkspaceToken(Boolean(getAccessToken()));
      loadDashboard().catch((err: Error) => setErrorMsg(err.message));
    }
  }, [open, loadDashboard]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmAction) {
          setConfirmAction(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, confirmAction, onClose]);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      const result = await googleSignIn();
      setLocalAccessKey(null);
      setSignedInEmail(result.user.email || null);
      setHasWorkspaceToken(Boolean(result.accessToken));
      await loadDashboard(result.idToken);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAccessKeySignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const key = ownerKeyInput.trim();
    if (!key) return;
    setAuthLoading(true);
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      await loadDashboard(`key:${key}`);
      setLocalAccessKey(key);
      setSignedInEmail('Owner (Access Key)');
      setHasWorkspaceToken(true);
      setOwnerKeyInput('');
    } catch (err) {
      setLocalAccessKey(null);
      setErrorMsg(err instanceof Error ? err.message : 'Invalid owner access key.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setLocalAccessKey(null);
    setSignedInEmail(null);
    setHasWorkspaceToken(false);
    setReviews([]);
    setMessages([]);
    setFormConfig(null);
    setSheetUrl('');
    setSheetInput('');
    setStatusNotice(null);
    setErrorMsg(null);
  };

  const handleSaveSheetUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const idToken = await getBearerToken();
    if (!idToken) {
      setErrorMsg('Please sign in first.');
      return;
    }
    setBusyAction('save-sheet');
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      const res = await fetch('/api/owner/reviews/sheet', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ sheetUrl: sheetInput.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(
            'Backend API (/api/owner/reviews/sheet) returned 404. Redeploy with /api enabled or set GOOGLE_SHEET_URL in Vercel Environment Variables.'
          );
        }
        throw new Error(data.error || 'Failed to save Google Sheet link.');
      }
      setSheetUrl(data.sheetUrl || '');
      onReviewsUpdated();
      setStatusNotice(
        data.sheetUrl
          ? data.persistent === false
            ? `Connected Google Sheet! Found ${data.approvedCount} approved row(s). Note: add GOOGLE_SHEET_URL in your Vercel Environment Variables so this stays saved permanently.`
            : `Connected Google Sheet! Found ${data.approvedCount} row(s) marked "Yes" in the Approved column.`
          : 'Disconnected Google Sheet.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save Google Sheet.');
    } finally {
      setBusyAction(null);
    }
  };

  const saveFormConfigToServer = async (linked: LinkedGoogleForm) => {
    const idToken = await getBearerToken();
    if (!idToken) throw new Error('Please sign in with Google first.');
    const res = await fetch('/api/owner/reviews/config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(linked),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Failed to save Google Form link.');
    setFormConfig(data.formConfig);
    onReviewsUpdated();
  };

  const handleCreateGoogleForm = async () => {
    const accessToken = getAccessToken();
    if (!accessToken) {
      setErrorMsg('Please sign in with Google again to grant Google Forms access.');
      return;
    }
    setBusyAction('create-form');
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      const created = await createReviewGoogleForm(accessToken);
      await saveFormConfigToServer(created);
      setStatusNotice(`Created & connected "${created.formTitle}" in your Google Forms.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not create Google Form.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleLinkExistingForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const accessToken = getAccessToken();
    if (!accessToken) {
      setErrorMsg('Please sign in with Google again to read your Google Form.');
      return;
    }
    setBusyAction('link-form');
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      const linked = await inspectGoogleForm(accessToken, formInput);
      await saveFormConfigToServer(linked);
      setFormInput('');
      setStatusNotice(`Linked Google Form "${linked.formTitle}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not link Google Form.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSyncResponses = async () => {
    const accessToken = getAccessToken();
    const idToken = await getCurrentIdToken();
    if (!accessToken || !idToken || !formConfig) {
      setErrorMsg('Sign in with Google and link a Google Form first.');
      return;
    }
    setBusyAction('sync');
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      const responses = await fetchFormResponses(
        accessToken,
        formConfig.formId,
        formConfig.questionIds
      );
      const syncRes = await fetch('/api/owner/reviews/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ responses }),
      });
      const data = await syncRes.json().catch(() => ({}));
      if (!syncRes.ok) throw new Error(data.error || 'Sync failed.');
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      setStatusNotice(
        data.addedCount > 0
          ? `Synced ${data.addedCount} new review response(s) from Google Forms for your approval.`
          : `Checked Google Forms (${responses.length} total response(s)) — no new unreviewed entries.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to sync Google Form responses.');
    } finally {
      setBusyAction(null);
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction) return;
    const idToken = await getBearerToken();
    if (!idToken) {
      setErrorMsg('Session expired. Please sign in with Google again.');
      setConfirmAction(null);
      return;
    }

    setBusyAction('confirm');
    setErrorMsg(null);
    try {
      if (confirmAction.kind === 'review_status') {
        const res = await fetch('/api/owner/reviews/status', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            id: confirmAction.review.id,
            status: confirmAction.nextStatus,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to update review status.');
        setReviews((prev) =>
          prev.map((r) => (r.id === confirmAction.review.id ? data.review : r))
        );
        setStatusNotice(
          `Review from ${confirmAction.review.name} marked as ${confirmAction.nextStatus}.`
        );
        onReviewsUpdated();
      } else if (confirmAction.kind === 'delete_message') {
        const res = await fetch(
          `/api/owner/messages/${encodeURIComponent(confirmAction.msg.id)}`,
          {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${idToken}` },
          }
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to delete message.');
        setMessages((prev) => prev.filter((m) => m.id !== confirmAction.msg.id));
        setStatusNotice(`Deleted message from ${confirmAction.msg.name}.`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyAction(null);
      setConfirmAction(null);
    }
  };

  const toggleMessageRead = async (msg: OwnerContactMessage) => {
    const idToken = await getBearerToken();
    if (!idToken) return;
    const res = await fetch(`/api/owner/messages/${encodeURIComponent(msg.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ read: !msg.read }),
    });
    if (res.ok) {
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: !m.read } : m)));
    }
  };

  if (!open) return null;

  const filteredReviews = reviews.filter(
    (r) => reviewFilter === 'all' || r.status === reviewFilter
  );
  const pendingCount = reviews.filter((r) => r.status === 'pending').length;
  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-manager-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !confirmAction) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[90vh] rounded-xl bg-surface-container border border-outline-variant shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-outline-variant flex items-center justify-between gap-4">
          <div>
            <span className="font-label text-label-sm text-cyan-highlight">
              Google Forms &amp; Inbox Manager
            </span>
            <h3 id="owner-manager-title" className="font-headline text-headline-md text-on-surface">
              Review Approval &amp; Messages
            </h3>
          </div>
          <div className="flex items-center gap-3">
            {signedInEmail && (
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-full bg-surface-container-high border border-outline-variant px-3.5 py-1.5 font-label text-label-sm text-on-surface-variant hover:text-on-surface hover:border-electric-blue transition-colors"
              >
                Sign out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close manager"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:border-electric-blue"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          {!signedInEmail || !hasWorkspaceToken ? (
            <div className="rounded-xl bg-surface-container-low border border-outline-variant p-8 flex flex-col items-center text-center gap-5">
              <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  verified_user
                </span>
              </div>
              <div className="flex flex-col gap-2 max-w-md">
                <h4 className="font-title text-title-lg text-on-surface">
                  Sign in as Portfolio Owner
                </h4>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Sign in with your Google account (venkatdev0807@gmail.com) to link or create your
                  Google Form, sync review responses, approve what appears on your portfolio, and
                  read contact messages.
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-lg bg-error/10 border border-error/40 px-4 py-3 text-left max-w-lg flex flex-col gap-2">
                  <p className="font-body text-body-sm text-error">{errorMsg}</p>
                  {(errorMsg.includes('unauthorized-domain') ||
                    errorMsg.toLowerCase().includes('origin') ||
                    errorMsg.toLowerCase().includes('domain')) && (
                    <div className="font-body text-body-sm text-on-surface-variant flex flex-col gap-1.5 pt-1 border-t border-error/20">
                      <span>
                        Current hostname:{' '}
                        <code className="font-label text-on-surface bg-surface px-1.5 py-0.5 rounded">
                          {window.location.hostname}
                        </code>
                      </span>
                      {getProjectId() && (
                        <a
                          href={`https://console.firebase.google.com/project/${encodeURIComponent(
                            getProjectId()
                          )}/authentication/settings`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-label text-label-sm text-cyan-highlight hover:underline"
                        >
                          Open Firebase Authorized Domains Settings →
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Official Sign in with Google button style */}
              <button
                type="button"
                disabled={authLoading}
                onClick={handleGoogleSignIn}
                className="inline-flex items-center gap-3 rounded-full bg-[#FFFFFF] text-[#1F1F1F] px-5 py-2.5 font-body text-label-lg font-medium border border-[#747775] shadow-sm hover:bg-[#F8FAFD] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>{authLoading ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>

              {/* Origin / Domain registration helper */}
              <div className="w-full max-w-lg rounded-lg bg-surface border border-outline-variant p-4 text-left flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-cyan-highlight">
                    OAuth Origin &amp; Domain Info
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(window.location.origin);
                        setCopiedOrigin(true);
                        setTimeout(() => setCopiedOrigin(false), 2000);
                      } catch {
                        setCopiedOrigin(false);
                      }
                    }}
                    className="font-label text-label-sm text-on-surface-variant hover:text-cyan-highlight transition-colors"
                  >
                    {copiedOrigin ? 'Copied Origin' : 'Copy Origin URL'}
                  </button>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant break-all">
                  Origin:{' '}
                  <code className="font-label text-on-surface">{window.location.origin}</code>
                </p>
                {getOAuthClientId() && (
                  <p className="font-body text-body-sm text-on-surface-variant break-all">
                    Client ID:{' '}
                    <code className="font-label text-on-surface">{getOAuthClientId()}</code>
                  </p>
                )}
                {getProjectId() && (
                  <div className="flex flex-wrap gap-4 pt-1">
                    <a
                      href={
                        getOAuthClientId()
                          ? `https://console.cloud.google.com/apis/credentials/oauthclient/${encodeURIComponent(
                              getOAuthClientId()
                            )}?project=${encodeURIComponent(getProjectId())}`
                          : `https://console.cloud.google.com/apis/credentials?project=${encodeURIComponent(
                              getProjectId()
                            )}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm text-primary hover:underline"
                    >
                      Add Origin to OAuth Client →
                    </a>
                    <a
                      href={`https://console.firebase.google.com/project/${encodeURIComponent(
                        getProjectId()
                      )}/authentication/settings`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm text-cyan-highlight hover:underline"
                    >
                      Add Domain in Firebase Auth →
                    </a>
                  </div>
                )}

                <form
                  onSubmit={handleAccessKeySignIn}
                  className="flex items-center gap-2 pt-3 mt-1 border-t border-outline-variant/60"
                >
                  <input
                    type="password"
                    value={ownerKeyInput}
                    onChange={(e) => setOwnerKeyInput(e.target.value)}
                    placeholder="Or unlock with OWNER_ACCESS_KEY (from .env)"
                    className="flex-1 rounded bg-surface-container-low border border-outline-variant px-3 py-1.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={authLoading || !ownerKeyInput.trim()}
                    className="rounded bg-surface-container-high border border-outline-variant px-3.5 py-1.5 font-label text-label-sm text-on-surface hover:border-primary disabled:opacity-50"
                  >
                    Unlock
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <>
              {/* Account Bar + Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className={`rounded-full px-4 py-2 font-label text-label-md transition-colors ${
                      activeTab === 'reviews'
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Google Forms Reviews ({pendingCount} pending)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inbox')}
                    className={`rounded-full px-4 py-2 font-label text-label-md transition-colors ${
                      activeTab === 'inbox'
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Inbox Messages ({unreadCount} unread)
                  </button>
                </div>

                <span className="font-label text-label-sm text-on-surface-variant">
                  Signed in as {signedInEmail}
                </span>
              </div>

              {errorMsg && (
                <div className="rounded-lg bg-error/15 border border-error/50 px-4 py-3 font-body text-body-sm text-on-surface">
                  {errorMsg}
                </div>
              )}
              {statusNotice && (
                <div className="rounded-lg bg-primary-container/60 border border-electric-blue/50 px-4 py-3 font-body text-body-sm text-on-primary-container">
                  {statusNotice}
                </div>
              )}

              {activeTab === 'reviews' ? (
                <div className="flex flex-col gap-6">
                  {/* Google Sheet Auto-Approval Connection Box */}
                  <div className="rounded-xl bg-surface-container-low border border-outline-variant p-5 flex flex-col gap-3">
                    <div>
                      <span className="font-label text-label-sm text-primary">
                        Google Sheet (&ldquo;XL Sheet&rdquo;) Auto-Approval
                      </span>
                      <h4 className="font-title text-title-md text-on-surface">
                        {sheetUrl ? 'Google Sheet Connected' : 'Link Your Form_Responses Google Sheet'}
                      </h4>
                      <p className="font-body text-body-sm text-on-surface-variant mt-1">
                        Share your sheet as <strong>Anyone with the link (Viewer)</strong> and paste
                        its URL below. Every row with <strong>Yes</strong> in the{' '}
                        <strong>Approved</strong> column displays on your portfolio automatically.
                      </p>
                    </div>
                    <form onSubmit={handleSaveSheetUrl} className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        value={sheetInput}
                        onChange={(e) => setSheetInput(e.target.value)}
                        placeholder="https://docs.google.com/spreadsheets/d/.../edit"
                        className="flex-1 rounded-lg bg-surface border border-outline-variant px-3.5 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={busyAction === 'save-sheet'}
                        className="rounded-lg bg-primary text-on-primary px-4 py-2 font-label text-label-sm hover:opacity-90 disabled:opacity-50 shrink-0"
                      >
                        {busyAction === 'save-sheet' ? 'Checking...' : 'Save & Sync Sheet'}
                      </button>
                    </form>
                  </div>

                  {/* Google Form Connection Box */}
                  <div className="rounded-xl bg-surface-container-low border border-outline-variant p-5 flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="font-label text-label-sm text-cyan-highlight">
                          Google Form Connection
                        </span>
                        <h4 className="font-title text-title-md text-on-surface">
                          {formConfig ? formConfig.formTitle : 'No Google Form linked yet'}
                        </h4>
                      </div>

                      {formConfig && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busyAction === 'sync'}
                            onClick={handleSyncResponses}
                            className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-sm hover:bg-cyan-highlight hover:text-on-tertiary disabled:opacity-60 transition-colors"
                          >
                            <span
                              className="material-symbols-outlined text-body-md"
                              aria-hidden="true"
                            >
                              sync
                            </span>
                            <span>
                              {busyAction === 'sync' ? 'Syncing...' : 'Sync Form Responses'}
                            </span>
                          </button>

                          <a
                            href={`https://docs.google.com/forms/d/${encodeURIComponent(
                              formConfig.formId
                            )}/edit#responses`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container border border-secondary/50 px-3.5 py-2 font-label text-label-sm text-on-secondary-container hover:border-secondary transition-colors"
                          >
                            <span>Google Forms Responses</span>
                            <span
                              className="material-symbols-outlined text-body-md"
                              aria-hidden="true"
                            >
                              analytics
                            </span>
                          </a>

                          <a
                            href={formConfig.responderUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high border border-outline-variant px-3.5 py-2 font-label text-label-sm text-on-surface hover:border-electric-blue transition-colors"
                          >
                            <span>Open Form</span>
                            <span
                              className="material-symbols-outlined text-body-md"
                              aria-hidden="true"
                            >
                              open_in_new
                            </span>
                          </a>

                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(formConfig.responderUri);
                                setCopiedLink(true);
                                setTimeout(() => setCopiedLink(false), 2000);
                              } catch {
                                setCopiedLink(false);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high border border-outline-variant px-3.5 py-2 font-label text-label-sm text-on-surface-variant hover:text-cyan-highlight transition-colors"
                          >
                            <span>{copiedLink ? 'Copied Link' : 'Copy Share Link'}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <p className="font-body text-body-sm text-on-surface-variant">
                      Check submissions anytime directly on{' '}
                      <a
                        href={
                          formConfig
                            ? `https://docs.google.com/forms/d/${encodeURIComponent(
                                formConfig.formId
                              )}/edit#responses`
                            : 'https://docs.google.com/forms/'
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-highlight hover:underline"
                      >
                        Google Forms (Responses tab)
                      </a>{' '}
                      or click <strong>Sync Form Responses</strong> to pull them into your Pending
                      queue below.
                    </p>

                    <div className="flex flex-col md:flex-row gap-3 pt-2 border-t border-outline-variant/60">
                      <button
                        type="button"
                        disabled={busyAction === 'create-form'}
                        onClick={handleCreateGoogleForm}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-surface-container-high border border-electric-blue/60 px-4 py-2.5 font-label text-label-sm text-on-surface hover:bg-primary hover:text-on-primary disabled:opacity-60 transition-colors shrink-0"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          add_circle
                        </span>
                        <span>
                          {busyAction === 'create-form'
                            ? 'Creating Form...'
                            : 'Create New Review Google Form'}
                        </span>
                      </button>

                      <form onSubmit={handleLinkExistingForm} className="flex flex-1 gap-2">
                        <input
                          type="text"
                          value={formInput}
                          onChange={(e) => setFormInput(e.target.value)}
                          placeholder="Or paste existing Google Form URL or Form ID..."
                          className="flex-1 rounded-lg bg-surface border border-outline-variant px-3.5 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-electric-blue focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={busyAction === 'link-form' || !formInput.trim()}
                          className="rounded-lg bg-surface-container-high border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-electric-blue disabled:opacity-50 transition-colors shrink-0"
                        >
                          {busyAction === 'link-form' ? 'Linking...' : 'Link Form'}
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Review Filter Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(['pending', 'approved', 'rejected', 'all'] as const).map((statusKey) => (
                      <button
                        key={statusKey}
                        type="button"
                        onClick={() => setReviewFilter(statusKey)}
                        className={`rounded-full px-3.5 py-1.5 font-label text-label-sm capitalize transition-colors ${
                          reviewFilter === statusKey
                            ? 'bg-primary-container text-on-primary-container border border-electric-blue'
                            : 'bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {statusKey} (
                        {statusKey === 'all'
                          ? reviews.length
                          : reviews.filter((r) => r.status === statusKey).length}
                        )
                      </button>
                    ))}
                  </div>

                  {/* Review List */}
                  {filteredReviews.length === 0 ? (
                    <div className="rounded-xl bg-surface-container-low border border-outline-variant p-6 text-center font-body text-body-sm text-on-surface-variant">
                      No {reviewFilter === 'all' ? '' : reviewFilter} reviews found yet. Share your
                      Google Form or click Sync Form Responses after receiving submissions.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {filteredReviews.map((review) => (
                        <div
                          key={review.id}
                          className="rounded-xl bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-title text-title-md text-on-surface">
                                  {review.name}
                                </span>
                                <span className="font-label text-label-sm text-on-surface-variant">
                                  · {review.roleCompany}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 font-label text-label-sm text-on-surface-variant mt-0.5">
                                <span className="text-warning">{'★'.repeat(review.rating)}</span>
                                <span>·</span>
                                <span>
                                  {review.source === 'google_form'
                                    ? 'Google Form'
                                    : 'Direct Submission'}
                                </span>
                                <span>·</span>
                                <span className="capitalize">{review.status}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {review.status !== 'approved' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmAction({
                                      kind: 'review_status',
                                      review,
                                      nextStatus: 'approved',
                                    })
                                  }
                                  className="rounded-full bg-success/20 border border-success/60 text-success px-3.5 py-1.5 font-label text-label-sm hover:bg-success hover:text-on-success transition-colors"
                                >
                                  Approve
                                </button>
                              )}
                              {review.status !== 'rejected' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmAction({
                                      kind: 'review_status',
                                      review,
                                      nextStatus: 'rejected',
                                    })
                                  }
                                  className="rounded-full bg-surface-container-high border border-outline-variant text-on-surface-variant px-3.5 py-1.5 font-label text-label-sm hover:border-error hover:text-error transition-colors"
                                >
                                  {review.status === 'approved' ? 'Hide' : 'Reject'}
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="font-body text-body-sm text-on-surface-variant italic">
                            &ldquo;{review.quote}&rdquo;
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {messages.length === 0 ? (
                    <div className="rounded-xl bg-surface-container-low border border-outline-variant p-6 text-center font-body text-body-sm text-on-surface-variant">
                      No messages received from the Contact form yet.
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-xl border p-4 flex flex-col gap-3 ${
                          msg.read
                            ? 'bg-surface-container-low border-outline-variant'
                            : 'bg-surface-container-high border-electric-blue/60'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-title text-title-md text-on-surface">
                                {msg.subject}
                              </span>
                              {!msg.read && (
                                <span className="font-label text-label-sm text-cyan-highlight">
                                  · Unread
                                </span>
                              )}
                            </div>
                            <p className="font-label text-label-sm text-on-surface-variant">
                              From: {msg.name} ({msg.email}) ·{' '}
                              {new Date(msg.createdAt).toLocaleString()}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                                msg.email
                              )}&su=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full bg-primary text-on-primary px-3.5 py-1.5 font-label text-label-sm hover:bg-cyan-highlight hover:text-on-tertiary transition-colors"
                            >
                              Reply in Gmail
                            </a>
                            <button
                              type="button"
                              onClick={() => toggleMessageRead(msg)}
                              className="rounded-full bg-surface-container border border-outline-variant px-3 py-1.5 font-label text-label-sm text-on-surface-variant hover:text-on-surface transition-colors"
                            >
                              {msg.read ? 'Mark Unread' : 'Mark Read'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({ kind: 'delete_message', msg })
                              }
                              className="rounded-full bg-surface-container border border-outline-variant px-3 py-1.5 font-label text-label-sm text-error hover:border-error transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        <p className="font-body text-body-sm text-on-surface whitespace-pre-line">
                          {msg.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Explicit Confirmation Dialog for Mutations */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-surface/80 backdrop-blur-sm"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-action-title"
        >
          <div className="w-full max-w-md rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-4 shadow-2xl">
            <h4 id="confirm-action-title" className="font-headline text-title-lg text-on-surface">
              {confirmAction.kind === 'review_status'
                ? confirmAction.nextStatus === 'approved'
                  ? `Approve review from ${confirmAction.review.name}?`
                  : `Hide / reject review from ${confirmAction.review.name}?`
                : `Delete message from ${confirmAction.msg.name}?`}
            </h4>
            <p className="font-body text-body-sm text-on-surface-variant">
              {confirmAction.kind === 'review_status'
                ? confirmAction.nextStatus === 'approved'
                  ? 'This review will immediately be published in the public "What people say" section on your portfolio.'
                  : 'This review will be removed from public display and kept out of the approved testimonials list.'
                : `This will permanently delete the contact inquiry "${confirmAction.msg.subject}".`}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={busyAction === 'confirm'}
                onClick={() => setConfirmAction(null)}
                className="rounded-full bg-surface-container-high border border-outline-variant px-4 py-2 font-label text-label-md text-on-surface hover:border-electric-blue"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyAction === 'confirm'}
                onClick={executeConfirmedAction}
                className={`rounded-full px-5 py-2 font-label text-label-md ${
                  confirmAction.kind === 'review_status' &&
                  confirmAction.nextStatus === 'approved'
                    ? 'bg-primary text-on-primary hover:bg-cyan-highlight hover:text-on-tertiary'
                    : 'bg-error text-on-error hover:opacity-90'
                }`}
              >
                {busyAction === 'confirm' ? 'Saving...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
