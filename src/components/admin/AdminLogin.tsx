import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { isFirebaseConfigured, firebaseConfig } from '../../lib/firebase';
import { demoAllowed, describeAuthError, type AdminSession } from '../../lib/useAdminSession';
import { Notice } from './ui';
import { ADMIN_ROLES } from '../../lib/storage';

export default function AdminLogin({ session }: { session: AdminSession }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await session.signIn(email, password);
    } catch (err) {
      setError(describeAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const onReset = async () => {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Enter your email above first, then click “Forgot password”.');
      return;
    }
    try {
      await session.resetPassword(email);
      setInfo('If that account exists, a password reset email is on its way.');
    } catch (err) {
      setError(describeAuthError(err));
    }
  };

  const notAdmin = session.status === 'not-admin';
  const checkError = session.status === 'check-error';
  const uid = session.user?.uid ?? '';

  const accessHelp = (() => {
    const c = session.check;
    if (!c || c.ok) return '';
    switch (c.reason) {
      case 'no-admin-doc':
        return `In the Firebase console → Firestore, create a document at admins/${uid} with the field role: "owner", then click “Check again”.`;
      case 'invalid-role':
        return `admins/${uid} has role "${c.detail ?? ''}". Allowed roles are ${ADMIN_ROLES.join(', ')} — update the field, then click “Check again”.`;
      case 'permission-denied':
        return 'Firestore refused the check. Deploy the security rules from this project (firebase deploy --only firestore:rules), make sure admins/' + uid + ' exists, then click “Check again”.';
      case 'network':
        return 'Firestore could not be reached (offline, or the database has not been created yet). Check your connection and click “Check again”.';
      default:
        return `Unexpected error while checking access${c.detail ? `: ${c.detail}` : ''}.`;
    }
  })();

  const [copied, setCopied] = useState(false);
  const copyUid = async () => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between border-r border-line bg-surface p-12 lg:flex">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-ink font-mono text-[11px] text-paper">DG</span>
          <span className="font-semibold tracking-tight">Drawable Group</span>
        </Link>
        <div>
          <p className="eyebrow">Studio CMS</p>
          <h1 className="display mt-4 text-5xl leading-[1.02]">Edit every section of the site without touching code.</h1>
          <ol className="mt-10 space-y-4 text-sm text-muted">
            {['Site content — hero, pillars, about, navigation, contact', 'Portfolio & article archive — full CRUD', 'Bulk JSON / CSV importer', 'Inquiry inbox'].map((t, i) => (
              <li key={t} className="flex gap-4">
                <span className="font-mono text-ink">{String(i + 1).padStart(2, '0')}</span>
                {t}
              </li>
            ))}
          </ol>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Project · {firebaseConfig.projectId}</p>
      </div>

      <div className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <p className="eyebrow">/admin</p>
          <h2 className="display mt-3 text-3xl">Sign in</h2>
          <p className="mt-2 text-sm text-muted">Use the email & password account created in Firebase Authentication.</p>

          {(notAdmin || checkError) && session.user && (
            <div className="mt-6">
              <Notice tone={checkError ? 'error' : 'warn'}>
                <p className="font-medium">
                  Signed in as {session.user.email}
                  {notAdmin ? ', but this account does not have Studio access.' : ', but access could not be verified.'}
                </p>
                <p className="mt-2 text-xs leading-relaxed">{accessHelp}</p>
                <p className="mt-2 break-all font-mono text-[11px] opacity-80">UID: {session.user.uid}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs">
                  <button className="underline underline-offset-4" onClick={() => void copyUid()}>
                    {copied ? 'Copied ✓' : 'Copy UID'}
                  </button>
                  <button className="underline underline-offset-4" onClick={session.retry}>
                    Check again
                  </button>
                  <button className="underline underline-offset-4" onClick={() => void session.signOut()}>
                    Sign out
                  </button>
                </div>
              </Notice>
            </div>
          )}

          {!isFirebaseConfigured && (
            <div className="mt-6">
              <Notice tone="warn">Firebase is not configured — use the demo preview below.</Notice>
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="a-email">
                Email
              </label>
              <input id="a-email" type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!isFirebaseConfigured} />
            </div>
            <div>
              <label className="label" htmlFor="a-pass">
                Password
              </label>
              <input
                id="a-pass"
                type="password"
                autoComplete="current-password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={!isFirebaseConfigured}
              />
            </div>
            {error && <Notice tone="error">{error}</Notice>}
            {info && <Notice tone="success">{info}</Notice>}
            <button type="submit" className="btn-primary w-full" disabled={busy || !isFirebaseConfigured}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            <button type="button" className="w-full text-center text-xs text-muted underline underline-offset-4 hover:text-ink" onClick={onReset} disabled={!isFirebaseConfigured}>
              Forgot password
            </button>
          </form>

          {demoAllowed && (
            <div className="mt-10 rounded-xl border border-dashed border-accent/50 p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-accent">Local / demo preview</p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Explore the dashboard with sample data stored only in this browser (localStorage). Nothing is written to Firestore, and the public site will show the
                same local data until you exit demo mode.
              </p>
              <button className="btn-outline btn-sm mt-3" onClick={session.enterDemo}>
                Enter demo preview
              </button>
            </div>
          )}

          <Link to="/" className="mt-10 block text-center text-xs text-muted hover:text-ink">
            ← Back to the website
          </Link>
        </div>
      </div>
    </div>
  );
}
