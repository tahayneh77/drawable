import { useCallback, useEffect, useState } from 'react';
import {
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { app, isFirebaseConfigured } from './firebase';
import { checkIsAdmin, isDemoMode, setDemoMode } from './storage';

// Initialised here (not in firebase.ts) so the Auth SDK is only downloaded with /admin.
const auth = app ? getAuth(app) : null;

export type AdminStatus = 'loading' | 'signed-out' | 'admin' | 'not-admin' | 'demo';

/** The local demo preview is offered in dev, when Firebase is unconfigured, or when VITE_ENABLE_DEMO=true. */
export const demoAllowed =
  !isFirebaseConfigured || import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO === 'true';

export interface AdminSession {
  status: AdminStatus;
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  enterDemo: () => void;
  exitDemo: () => void;
}

export function useAdminSession(): AdminSession {
  const [status, setStatus] = useState<AdminStatus>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (isDemoMode()) {
      setStatus('demo');
      setUser(null);
      return;
    }
    if (!auth) {
      setStatus('signed-out');
      return;
    }
    setStatus('loading');
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        setStatus('signed-out');
        return;
      }
      setStatus('loading');
      setStatus((await checkIsAdmin(u.uid)) ? 'admin' : 'not-admin');
    });
  }, [version]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase Authentication is not configured.');
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!auth) throw new Error('Firebase Authentication is not configured.');
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const signOut = useCallback(async () => {
    if (isDemoMode()) {
      setDemoMode(false);
      setVersion((v) => v + 1);
      return;
    }
    if (auth) await firebaseSignOut(auth);
  }, []);

  const enterDemo = useCallback(() => {
    setDemoMode(true);
    setVersion((v) => v + 1);
  }, []);

  const exitDemo = useCallback(() => {
    setDemoMode(false);
    setVersion((v) => v + 1);
  }, []);

  return { status, user, signIn, resetPassword, signOut, enterDemo, exitDemo };
}

export function describeAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.';
    case 'auth/invalid-email':
      return 'That email address is not valid.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error — check your connection.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is not enabled in the Firebase console.';
    case 'auth/configuration-not-found':
      return 'Firebase Authentication has not been set up for this project yet.';
    default:
      return (error as Error)?.message ?? 'Sign-in failed.';
  }
}
