import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = [
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/forms.responses.readonly',
];

export interface AuthUserProfile {
  email: string | null;
  displayName?: string | null;
}

interface GisTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GisNamespace {
  accounts?: {
    oauth2?: {
      initTokenClient: (config: {
        client_id: string;
        scope: string;
        prompt?: string;
        callback: (resp: GisTokenResponse) => void;
        error_callback?: (err: { type?: string; message?: string }) => void;
      }) => { requestAccessToken: (overrideConfig?: { prompt?: string }) => void };
    };
  };
}

declare global {
  interface Window {
    google?: GisNamespace;
  }
}

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));

let isSigningIn = false;
// Strictly in-memory token cache (never stored in localStorage/sessionStorage)
let cachedAccessToken: string | null = null;
let cachedOwnerIdToken: string | null = null;
let cachedFallbackUser: AuthUserProfile | null = null;

function loadGisScript(): Promise<void> {
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Google Identity Services.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Identity Services.'));
    document.head.appendChild(script);
  });
}

async function signInWithGisFallback(): Promise<{
  user: AuthUserProfile;
  accessToken: string;
  idToken: string;
}> {
  const clientId = (firebaseConfig as { oAuthClientId?: string }).oAuthClientId;
  if (!clientId) {
    throw new Error(
      `Domain "${window.location.hostname}" is not authorized in Firebase Authentication.`
    );
  }

  await loadGisScript();
  const oauth2 = window.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new Error('Google Sign-In client could not be initialized.');
  }

  const accessToken = await new Promise<string>((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: clientId,
      scope: ['openid', 'email', 'profile', ...SCOPES].join(' '),
      callback: (resp) => {
        if (resp.error || !resp.access_token) {
          reject(new Error(resp.error_description || resp.error || 'Google sign-in was cancelled.'));
          return;
        }
        resolve(resp.access_token);
      },
      error_callback: (err) => {
        reject(new Error(err.message || err.type || 'Google sign-in popup could not be opened.'));
      },
    });
    client.requestAccessToken({ prompt: 'consent select_account' });
  });

  const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!userInfoRes.ok) {
    throw new Error('Could not verify your Google account email after sign-in.');
  }
  const userInfo = (await userInfoRes.json()) as {
    email?: string;
    name?: string;
    email_verified?: boolean;
  };

  if (!userInfo.email || !userInfo.email_verified) {
    throw new Error('A verified Google account is required.');
  }

  const profile: AuthUserProfile = {
    email: userInfo.email,
    displayName: userInfo.name || null,
  };

  cachedAccessToken = accessToken;
  cachedOwnerIdToken = accessToken;
  cachedFallbackUser = profile;

  return {
    user: profile,
    accessToken,
    idToken: accessToken,
  };
}

export const initAuth = (
  onAuthSuccess?: (user: AuthUserProfile, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.({ email: user.email, displayName: user.displayName }, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else if (cachedFallbackUser && cachedAccessToken) {
      onAuthSuccess?.(cachedFallbackUser, cachedAccessToken);
    } else {
      cachedAccessToken = null;
      cachedOwnerIdToken = null;
      cachedFallbackUser = null;
      onAuthFailure?.();
    }
  });
};

export const googleSignIn = async (): Promise<{
  user: AuthUserProfile;
  accessToken: string;
  idToken: string;
}> => {
  try {
    isSigningIn = true;
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential?.accessToken) {
        throw new Error('Failed to obtain Google Workspace access token.');
      }
      cachedAccessToken = credential.accessToken;
      cachedOwnerIdToken = null;
      cachedFallbackUser = null;
      const idToken = await result.user.getIdToken();
      return {
        user: { email: result.user.email, displayName: result.user.displayName },
        accessToken: cachedAccessToken,
        idToken,
      };
    } catch (err: unknown) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code?: string }).code) : '';
      const msg = err instanceof Error ? err.message : String(err);
      if (code === 'auth/unauthorized-domain' || msg.includes('auth/unauthorized-domain')) {
        return await signInWithGisFallback();
      }
      throw err;
    }
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => cachedAccessToken;

export const getCurrentIdToken = async (): Promise<string | null> => {
  const user = auth.currentUser;
  if (user) return user.getIdToken();
  return cachedOwnerIdToken;
};

export const getCurrentUser = (): AuthUserProfile | null => {
  if (auth.currentUser) {
    return { email: auth.currentUser.email, displayName: auth.currentUser.displayName };
  }
  return cachedFallbackUser;
};

export const getProjectId = (): string => firebaseConfig.projectId || '';

export const getOAuthClientId = (): string =>
  (firebaseConfig as { oAuthClientId?: string }).oAuthClientId || '';

export const logout = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
  cachedOwnerIdToken = null;
  cachedFallbackUser = null;
};
