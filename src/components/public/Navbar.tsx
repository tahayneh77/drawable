import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSiteData } from '../../lib/siteData';
import { useTheme } from '../../lib/theme';

function isExternal(href: string) {
  return /^(https?:|mailto:|tel:)/i.test(href);
}

export function SmartLink({
  href,
  className,
  children,
  onClick,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  if (isExternal(href)) {
    return (
      <a href={href} className={className} onClick={onClick} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

/** Is a nav href the current location? Handles /path, /#hash and /path?query. */
function useIsActive() {
  const { pathname, hash, search } = useLocation();
  return (href: string) => {
    if (isExternal(href)) return false;
    const [pathAndQuery, h] = href.split('#');
    const [p, q] = pathAndQuery.split('?');
    const path = p || '/';
    if (path !== pathname) return false;
    if (h) return hash === `#${h}`;
    if (q) {
      const want = new URLSearchParams(q);
      const have = new URLSearchParams(search);
      return [...want.entries()].every(([k, v]) => have.get(k) === v);
    }
    return pathname !== '/' || !hash;
  };
}

export default function Navbar() {
  const { config } = useSiteData();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const location = useLocation();
  const isActive = useIsActive();

  useEffect(() => setOpen(false), [location.pathname, location.hash, location.search]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div
        className={`mx-auto flex h-14 max-w-editorial items-center justify-between gap-4 rounded-full border pl-3 pr-2 transition-all duration-300 sm:pl-5 ${
          scrolled || open ? 'border-line bg-paper/85 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.18)] backdrop-blur-md' : 'border-transparent bg-paper/0'
        }`}
      >
        <Link to="/" className="group flex items-center gap-2.5" aria-label={`${config.brand.name} — home`}>
          <span className="relative grid h-7 w-7 place-items-center rounded-full border border-ink/80">
            <span className="h-2 w-2 rounded-full bg-accent transition-transform group-hover:scale-125" />
          </span>
          <span className="text-[15px] font-semibold uppercase tracking-[0.08em]">
            {config.brand.name.split(' ')[0]}
            <span className="font-normal text-muted"> {config.brand.name.split(' ').slice(1).join(' ')}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {config.navigation.map((item, i) => (
            <SmartLink
              key={`${item.href}-${i}`}
              href={item.href}
              className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${isActive(item.href) ? 'bg-ink/[0.06] text-ink' : 'text-muted hover:text-ink'}`}
            >
              {item.label}
            </SmartLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleTheme}
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
          </button>
          <Link to="/admin" className="btn-outline btn-sm hidden lg:inline-flex">
            Studio
          </Link>
          <Link to="/#contact" className="btn-accent btn-sm hidden sm:inline-flex">
            Free conversation
          </Link>
          <button
            className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-ink/5 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          className="mx-auto mt-2 max-h-[calc(100vh-5.5rem)] max-w-editorial animate-fade overflow-y-auto rounded-3xl border border-line bg-paper p-4 shadow-xl md:hidden"
          aria-label="Mobile"
        >
          {config.navigation.map((item, i) => (
            <SmartLink
              key={`${item.href}-m-${i}`}
              href={item.href}
              className="flex items-baseline gap-4 border-b border-line px-2 py-4 text-2xl font-semibold tracking-tight last:border-0"
            >
              <span className="font-mono text-xs font-normal text-muted">{String(i + 1).padStart(2, '0')}</span>
              {item.label}
            </SmartLink>
          ))}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link to="/#contact" className="btn-accent">
              Free conversation
            </Link>
            <Link to="/admin" className="btn-outline">
              Studio login
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
