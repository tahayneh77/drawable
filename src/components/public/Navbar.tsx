import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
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

export default function Navbar() {
  const { config } = useSiteData();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname, location.hash]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkClass = 'text-sm text-muted transition-colors hover:text-ink';

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled || open ? 'border-line bg-paper/85 backdrop-blur-md' : 'border-transparent bg-paper'
      }`}
    >
      <div className="container-ed flex h-16 items-center justify-between gap-6">
        <Link to="/" className="group flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-ink font-mono text-[11px] font-medium text-paper transition-colors group-hover:bg-accent">
            {config.brand.shortName}
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-tight">{config.brand.name}</span>
            <span className="mt-1 hidden font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:block">
              {config.brand.tagline}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {config.navigation.map((item, i) =>
            item.href.startsWith('/') && !item.href.includes('#') ? (
              <NavLink
                key={`${item.href}-${i}`}
                to={item.href}
                className={({ isActive }) => `${linkClass} ${isActive ? '!text-ink' : ''}`}
              >
                <span className="mr-1.5 font-mono text-[10px] text-muted/70">{String(i + 1).padStart(2, '0')}</span>
                {item.label}
              </NavLink>
            ) : (
              <SmartLink key={`${item.href}-${i}`} href={item.href} className={linkClass}>
                <span className="mr-1.5 font-mono text-[10px] text-muted/70">{String(i + 1).padStart(2, '0')}</span>
                {item.label}
              </SmartLink>
            ),
          )}
        </nav>

        <div className="flex items-center gap-1">
          <button
            onClick={toggleTheme}
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
          </button>
          <Link to="/#contact" className="btn-primary btn-sm ml-2 hidden sm:inline-flex">
            Enquire
          </Link>
          <button
            className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-ink/5 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav className="container-ed animate-fade border-t border-line pb-6 pt-2 md:hidden" aria-label="Mobile">
          {config.navigation.map((item, i) => (
            <SmartLink
              key={`${item.href}-m-${i}`}
              href={item.href}
              className="flex items-baseline gap-4 border-b border-line py-4 text-2xl font-semibold tracking-tight"
            >
              <span className="font-mono text-xs font-normal text-muted">{String(i + 1).padStart(2, '0')}</span>
              {item.label}
            </SmartLink>
          ))}
        </nav>
      )}
    </header>
  );
}
