import { initializeApp, type FirebaseApp } from 'firebase/app';
import { initializeFirestore, type Firestore } from 'firebase/firestore';

/**
 * Drawable Group Firebase project.
 * Web API keys are public identifiers (not secrets) — access is enforced by
 * firestore.rules. Any value can be overridden with VITE_FIREBASE_* env vars.
 */
const env = import.meta.env;

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? 'AIzaSyCkQbI2VYN0UplHGgSS5KDwCxpjYZH6lws',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? 'drawable-group.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? 'drawable-group',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET ?? 'drawable-group.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '153782387737',
  appId: env.VITE_FIREBASE_APP_ID ?? '1:153782387737:web:3a1c800a8b8a154c331688',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID ?? 'G-SLD17Q0PTX',
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    // ignoreUndefinedProperties lets us save optional fields without stripping them first.
    db = initializeFirestore(app, { ignoreUndefinedProperties: true });
  } catch (error) {
    console.warn('[firebase] initialisation failed — falling back to local data.', error);
    app = null;
    db = null;
  }
}

// Auth is initialised lazily in src/lib/useAdminSession.ts so it only loads with /admin.
export { app, db };

/** Analytics is optional and loaded lazily in production only (keeps the dev console clean). */
export async function initAnalytics(): Promise<void> {
  if (!app || import.meta.env.DEV || !firebaseConfig.measurementId) return;
  try {
    const { getAnalytics, isSupported } = await import('firebase/analytics');
    if (await isSupported()) getAnalytics(app);
  } catch (error) {
    console.warn('[firebase] analytics unavailable', error);
  }
}
