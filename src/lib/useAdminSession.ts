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
import { checkIsAdmin, isDemoMode, setDemoMode, type AdminCheck } from './storage';

// Initialised here (not in firebase.ts) so the Auth SDK is only downloaded with /admin.
const auth = app ? getAuth(app) : null;

/**
 * - not-admin:   signed in, but admins/{uid} is missing or has a role that is not allowed
 * - check-error: signed in, but the admin check could not run (rules not deployed,
 *                offline, Firestore not created) — retryable, not a verdict
 */
export type AdminStatus = 'loading' | 'signed-out' | 'admin' | 'not-admin' | 'check-error' | 'demo';

/** The local demo preview is offered in dev, when Firebase is unconfigured, or when VITE_ENABLE_DEMO=true. */
export const demoAllowed =
  !isFirebaseConfigured || import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO === 'true';

export interface AdminSession {
  status: AdminStatus;
  user: User | null;
  /** Why access was refused or could not be checked (for not-admin / check-error). */
  check: AdminCheck | null;
  /** Re-run the admin check (e.g. after creating admins/{uid} or deploying rules). */
  retry: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  enterDemo: () => void;
  exitDemo: () => void;
}

export function useAdminSession(): AdminSession {
  const [status, setStatus] = useState<AdminStatus>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [check, setCheck] = useState<AdminCheck | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    setCheck(null);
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
    // Each auth event gets a sequence number so a slow admin check for a previous
    // user (or one that finishes after sign-out / unmount) can never overwrite state.
    let seq = 0;
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      const mine = ++seq;
      setUser(u);
      if (!u) {
        setCheck(null);
        setStatus('signed-out');
        return;
      }
      setStatus('loading');
      const result = await checkIsAdmin(u.uid);
      if (!active || mine !== seq) return;
      setCheck(result.ok ? null : result);
      if (result.ok) setStatus('admin');
      else setStatus(result.reason === 'no-admin-doc' || result.reason === 'invalid-role' ? 'not-admin' : 'check-error');
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [version]);

  const retry = useCallback(() => setVersion((v) => v + 1), []);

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

  return { status, user, check, retry, signIn, resetPassword, signOut, enterDemo, exitDemo };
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
