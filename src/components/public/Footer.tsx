import { Link } from 'react-router-dom';
import { useSiteData } from '../../lib/siteData';
import { SmartLink } from './Navbar';

/** Clean, minimal footer. */
export default function Footer() {
  const { config, source } = useSiteData();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line">
      <div className="container-ed flex flex-col gap-8 py-12 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-full border border-ink/80">
              <span className="h-2 w-2 rounded-full bg-accent" />
            </span>
            <span className="font-semibold uppercase tracking-[0.08em]">{config.brand.name}</span>
          </Link>
          <p className="mt-4 text-sm text-muted">{config.footer.note}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {config.navigation.map((n, i) => (
            <SmartLink key={`${n.href}-${i}`} href={n.href} className="text-muted hover:text-ink">
              {n.label}
            </SmartLink>
          ))}
          <Link to="/archive" className="text-muted hover:text-ink">
            Archive
          </Link>
          {config.contact.email && (
            <a href={`mailto:${config.contact.email}`} className="text-muted hover:text-ink">
              {config.contact.email}
            </a>
          )}
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container-ed flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-muted">
          <span>
            © {year} {config.footer.copyright}
          </span>
          <span className="flex items-center gap-4">
            {source !== 'firestore' && <span className="font-mono uppercase tracking-wider">{source === 'local' ? 'Local demo data' : 'Built-in content'}</span>}
            <Link to="/admin" className="hover:text-ink">
              Studio login
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
