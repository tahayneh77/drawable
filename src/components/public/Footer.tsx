import { Link } from 'react-router-dom';
import { useSiteData } from '../../lib/siteData';
import { SmartLink } from './Navbar';

export default function Footer() {
  const { config, source } = useSiteData();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="container-ed grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="text-2xl font-semibold tracking-tight">{config.brand.name}</p>
          <p className="mt-3 max-w-sm text-sm text-muted">{config.footer.note}</p>
        </div>
        <nav className="md:col-span-4" aria-label="Footer">
          <p className="eyebrow mb-4">Index</p>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {config.navigation.map((n, i) => (
              <li key={`${n.href}-${i}`}>
                <SmartLink href={n.href} className="text-muted hover:text-ink">
                  <span className="mr-2 font-mono text-[10px]">{String(i + 1).padStart(2, '0')}</span>
                  {n.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <p className="eyebrow mb-4">Contact</p>
          {config.contact.email && (
            <a href={`mailto:${config.contact.email}`} className="text-sm underline decoration-line underline-offset-4 hover:decoration-ink">
              {config.contact.email}
            </a>
          )}
          {config.contact.location && <p className="mt-2 text-sm text-muted">{config.contact.location}</p>}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-ed flex flex-wrap items-center justify-between gap-3 py-5 font-mono text-[11px] uppercase tracking-wider text-muted">
          <span>
            © {year} {config.footer.copyright}
          </span>
          <span className="flex items-center gap-4">
            {source !== 'firestore' && <span title="Content source">{source === 'local' ? 'Local demo data' : 'Built-in content'}</span>}
            <Link to="/admin" className="hover:text-ink">
              Studio login
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
