import { Suspense, lazy, useEffect } from 'react';
import { Link, Outlet, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import { SiteDataProvider, useSiteData } from './lib/siteData';
import { isDemoMode, setDemoMode } from './lib/storage';
import Navbar from './components/public/Navbar';
import Hero from './components/public/Hero';
import ThesisSection from './components/public/ThesisSection';
import FrameworkSection from './components/public/FrameworkSection';
import TypesDirectory from './components/public/TypesDirectory';
import PillarsSection from './components/public/PillarsSection';
import ProofStrip from './components/public/ProofStrip';
import AboutSection from './components/public/AboutSection';
import LibrarySection from './components/public/LibrarySection';
import FaqSection from './components/public/FaqSection';
import ArchiveExplorer from './components/public/ArchiveExplorer';
import { Accent } from './components/public/Section';
import ItemDetailModal from './components/public/ItemDetailModal';
import ErrorBoundary from './components/ErrorBoundary';
import ContactSection from './components/public/ContactSection';
import Footer from './components/public/Footer';

const AdminApp = lazy(() => import('./components/admin/AdminLayout'));

/* ------------------------------------------------------------------ */

function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  // New page without a hash: start at the top.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0 });
  }, [pathname]);

  // Hash target: keyed on location.key so clicking the same "#section" link again still scrolls.
  useEffect(() => {
    if (!hash) return undefined;
    const id = decodeURIComponent(hash.slice(1));
    // Wait a frame so the target section is rendered.
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    return () => window.clearTimeout(t);
  }, [hash, key]);

  return null;
}

function DemoBanner() {
  if (!isDemoMode()) return null;
  return (
    <div className="border-b border-accent/30 bg-accent/10 text-xs">
      <div className="container-ed flex flex-wrap items-center justify-between gap-2 py-2">
        <span className="font-mono uppercase tracking-wider text-accent">
          Demo preview — showing local browser data, not Firestore
        </span>
        <button
          className="font-mono uppercase tracking-wider text-ink underline underline-offset-4"
          onClick={() => {
            setDemoMode(false);
            window.location.reload();
          }}
        >
          Exit demo
        </button>
      </div>
    </div>
  );
}

function PublicLayout() {
  const { items, loading } = useSiteData();
  const [params, setParams] = useSearchParams();
  const openId = params.get('item');
  const openItem = openId ? items.find((i) => i.id === openId) ?? null : null;

  const close = () => {
    const next = new URLSearchParams(params);
    next.delete('item');
    setParams(next, { replace: false, preventScrollReset: true });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <DemoBanner />
      <Navbar />
      <main className="flex-1">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
      {openId && <ItemDetailModal item={openItem} requestedId={openId} items={items} loading={loading} onClose={close} />}
    </div>
  );
}

function HomePage() {
  return (
    <>
      {/* 01 */}
      <Hero />
      {/* 02 */}
      <ThesisSection />
      {/* 03 */}
      <FrameworkSection />
      {/* 04 */}
      <TypesDirectory />
      {/* 05 */}
      <PillarsSection />
      {/* 06 */}
      <ProofStrip />
      {/* 07 */}
      <AboutSection />
      {/* 08 */}
      <LibrarySection />
      {/* 09 */}
      <FaqSection />
      {/* 10 */}
      <ContactSection />
    </>
  );
}

function ArchivePage() {
  const { config } = useSiteData();
  return (
    <section className="container-ed pb-24 pt-14 sm:pt-20">
      <div className="max-w-3xl animate-fade-up">
        <p className="kicker">{config.archiveSection.eyebrow}</p>
        <h1 className="display mt-4 text-balance text-4xl leading-[1.02] sm:text-6xl">
          <Accent text={config.archiveSection.title} />
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-lg text-muted">{config.archiveSection.intro}</p>
      </div>
      <div className="mt-12">
        <ArchiveExplorer />
      </div>
    </section>
  );
}

function NotFound() {
  return (
    <section className="container-ed py-32">
      <p className="eyebrow">404</p>
      <h1 className="display mt-4 text-5xl">This page is not in the set.</h1>
      <Link to="/" className="btn-primary mt-8">
        Back to the index
      </Link>
    </section>
  );
}

function PublicShell() {
  return (
    <SiteDataProvider>
      <PublicLayout />
    </SiteDataProvider>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<PublicShell />}>
          <Route index element={<HomePage />} />
          <Route path="archive" element={<ArchivePage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="admin/*"
          element={
            <ErrorBoundary area="Studio CMS">
            <Suspense
              fallback={
                <div className="grid min-h-screen place-items-center">
                  <p className="eyebrow">Loading studio dashboard…</p>
                </div>
              }
            >
              <AdminApp />
            </Suspense>
            </ErrorBoundary>
          }
        />
      </Routes>
    </>
  );
}
