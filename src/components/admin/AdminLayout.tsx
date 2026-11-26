import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { useAdminSession, type AdminSession } from '../../lib/useAdminSession';
import { fetchAllItems, fetchInquiries, getDataMode, resetLocalDemoData } from '../../lib/storage';
import { firebaseConfig } from '../../lib/firebase';
import { useTheme } from '../../lib/theme';
import AdminLogin from './AdminLogin';
import SiteEditor from './SiteEditor';
import ArchiveManager from './ArchiveManager';
import BulkImporter from './BulkImporter';
import InquiryInbox from './InquiryInbox';

const NAV = [
  { to: 'site', label: 'Site Content', n: '01' },
  { to: 'archive', label: 'Portfolio & Articles', n: '02' },
  { to: 'import', label: 'Bulk Import', n: '03' },
  { to: 'inbox', label: 'Inquiry Inbox', n: '04' },
];

function Shell({ session }: { session: AdminSession }) {
  const [mobileNav, setMobileNav] = useState(false);
  const [counts, setCounts] = useState<{ items: number; newInquiries: number } | null>(null);
  const [theme, toggleTheme] = useTheme();
  const mode = getDataMode();

  const refreshCounts = () => {
    Promise.all([fetchAllItems(), fetchInquiries()])
      .then(([items, inq]) => setCounts({ items: items.length, newInquiries: inq.filter((i) => i.status === 'new').length }))
      .catch(() => setCounts(null));
  };
  useEffect(refreshCounts, []);

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[260px_1fr]">
      <aside
        className={`${mobileNav ? 'flex' : 'hidden'} fixed inset-0 z-40 flex-col border-r border-line bg-surface lg:sticky lg:inset-auto lg:top-0 lg:z-auto lg:flex lg:h-screen`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-ink font-mono text-[10px] text-paper">DG</span>
            <span className="text-sm font-semibold tracking-tight">Studio CMS</span>
          </Link>
          <button className="btn-ghost btn-sm lg:hidden" onClick={() => setMobileNav(false)}>
            ✕
          </button>
        </div>

        <div className="px-5 pt-5">
          {mode === 'local' ? (
            <div className="rounded-lg border border-dashed border-accent/50 px-3 py-2">
              <p className="font-mono text-[10px] uppercase tracking-wider text-accent">Demo preview · local data</p>
              <p className="mt-1 text-[11px] leading-snug text-muted">Changes stay in this browser only.</p>
            </div>
          ) : (
            <div className="rounded-lg border border-line px-3 py-2">
              <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" /> Live · Firestore
              </p>
              <p className="mt-1 truncate text-[11px] text-muted">{firebaseConfig.projectId}</p>
            </div>
          )}
        </div>

        <nav className="mt-4 flex-1 space-y-0.5 px-3">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              onClick={() => setMobileNav(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${isActive ? 'bg-ink text-paper' : 'text-muted hover:bg-ink/5 hover:text-ink'}`
              }
            >
              <span className="font-mono text-[10px] opacity-60">{n.n}</span>
              <span className="flex-1">{n.label}</span>
              {n.to === 'archive' && counts && <span className="font-mono text-[10px] opacity-70">{counts.items}</span>}
              {n.to === 'inbox' && counts && counts.newInquiries > 0 && (
                <span className="rounded-full bg-accent px-1.5 py-0.5 font-mono text-[10px] text-accent-ink">{counts.newInquiries}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 border-t border-line p-4 text-xs">
          <p className="truncate text-muted">{mode === 'local' ? 'Demo session' : session.user?.email}</p>
          <div className="flex flex-wrap gap-2">
            <a href="/" target="_blank" rel="noreferrer" className="btn-outline btn-sm">
              View site ↗
            </a>
            <button className="btn-ghost btn-sm" onClick={toggleTheme}>
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button className="btn-ghost btn-sm" onClick={() => void session.signOut()}>
              {mode === 'local' ? 'Exit demo' : 'Sign out'}
            </button>
          </div>
          {mode === 'local' && (
            <button
              className="text-[11px] text-muted underline underline-offset-4 hover:text-danger"
              onClick={() => {
                if (confirm('Reset all local demo data back to the sample content?')) {
                  resetLocalDemoData();
                  window.location.reload();
                }
              }}
            >
              Reset demo data
            </button>
          )}
        </div>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
          <button className="btn-outline btn-sm" onClick={() => setMobileNav(true)}>
            ☰ Menu
          </button>
          <span className="text-sm font-semibold">Studio CMS</span>
        </div>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-12">
          <Routes>
            <Route index element={<Navigate to="site" replace />} />
            <Route path="site" element={<SiteEditor />} />
            <Route path="archive" element={<ArchiveManager onChanged={refreshCounts} />} />
            <Route path="import" element={<BulkImporter onChanged={refreshCounts} />} />
            <Route path="inbox" element={<InquiryInbox onChanged={refreshCounts} />} />
            <Route path="*" element={<Navigate to="site" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

/** /admin entry: auth gate + dashboard. Lazy-loaded from App.tsx. */
export default function AdminApp() {
  const session = useAdminSession();

  useEffect(() => {
    document.title = 'Studio CMS — Drawable Group';
  }, []);

  if (session.status === 'loading') {
    return (
      <div className="grid min-h-screen place-items-center">
        <p className="eyebrow">Checking session…</p>
      </div>
    );
  }
  if (session.status === 'admin' || session.status === 'demo') return <Shell session={session} />;
  return <AdminLogin session={session} />;
}
