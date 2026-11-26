import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../../lib/siteData';
import { ITEM_TYPES, ITEM_TYPE_LABELS } from '../../types/cms';
import ArchiveExplorer from './ArchiveExplorer';
import FeaturedWork from './FeaturedWork';
import { SmartLink } from './Navbar';
import Section from './Section';

/** Service tiers + a scannable comparison strip. */
export function ServicesBlock() {
  const { config } = useSiteData();
  const { services } = config;
  const tiers = services.tiers;
  const features = useMemo(() => Array.from(new Set(tiers.flatMap((t) => t.includes.map((x) => x.trim()).filter(Boolean)))), [tiers]);
  if (!tiers.length) return null;

  return (
    <Section id="services" eyebrow={services.eyebrow} title={services.title} intro={services.intro} tone="surface">
      <div className={`grid gap-5 ${tiers.length >= 3 ? 'lg:grid-cols-3' : tiers.length === 2 ? 'md:grid-cols-2' : ''}`}>
        {tiers.map((t, i) => (
          <article
            key={`${t.name}-${i}`}
            className={`relative flex flex-col rounded-3xl border p-7 sm:p-8 ${t.highlighted ? 'border-ink bg-ink text-paper' : 'border-line bg-paper'}`}
          >
            {t.highlighted && (
              <span className="absolute right-6 top-6 rounded-full bg-accent px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-accent-ink">Most chosen</span>
            )}
            <p className={`font-mono text-[11px] ${t.highlighted ? 'text-paper/60' : 'text-muted'}`}>{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">{t.name}</h3>
            <p className={`mt-2 text-sm ${t.highlighted ? 'text-paper/70' : 'text-muted'}`}>{t.tagline}</p>
            <p className={`mt-6 border-t pt-5 text-sm font-medium ${t.highlighted ? 'border-paper/15' : 'border-line'}`}>{t.priceNote}</p>
            <ul className="mt-5 flex-1 space-y-2.5 text-sm">
              {t.includes.filter(Boolean).map((x) => (
                <li key={x} className="flex gap-3">
                  <span aria-hidden className="text-accent">
                    ✓
                  </span>
                  <span className={t.highlighted ? 'text-paper/85' : ''}>{x}</span>
                </li>
              ))}
            </ul>
            {t.ctaLabel && (
              <Link
                to="/#contact"
                className={`mt-8 ${t.highlighted ? 'btn bg-paper text-ink hover:bg-accent hover:text-accent-ink' : 'btn-outline'}`}
              >
                {t.ctaLabel} <span aria-hidden>→</span>
              </Link>
            )}
          </article>
        ))}
      </div>

      {features.length > 0 && tiers.length > 1 && (
        <div className="mt-10 overflow-x-auto rounded-3xl border border-line bg-paper">
          <table className="w-full min-w-[560px] text-sm">
            <caption className="sr-only">Service comparison</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="px-6 py-4 text-left font-mono text-[10.5px] font-normal uppercase tracking-wider text-muted">
                  Compare
                </th>
                {tiers.map((t, i) => (
                  <th key={`${t.name}-h-${i}`} scope="col" className={`px-4 py-4 text-center font-semibold ${t.highlighted ? 'text-accent' : ''}`}>
                    {t.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {features.map((f) => (
                <tr key={f} className="border-b border-line last:border-0">
                  <th scope="row" className="px-6 py-3.5 text-left font-normal text-muted">
                    {f}
                  </th>
                  {tiers.map((t, i) => {
                    const has = t.includes.some((x) => x.trim() === f);
                    return (
                      <td key={`${t.name}-${f}-${i}`} className="px-4 py-3.5 text-center">
                        {has ? (
                          <span className="text-accent" aria-label="Included">
                            ●
                          </span>
                        ) : (
                          <span className="text-line" aria-label="Not included">
                            —
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}

/** The full archive / articles explorer on the home page. */
export function LibraryBlock() {
  const { config, items } = useSiteData();
  const { archiveSection } = config;
  const counts = ITEM_TYPES.map((t) => ({ t, n: items.filter((i) => i.type === t).length }));

  return (
    <Section
      id="library"
      eyebrow={archiveSection.eyebrow}
      title={archiveSection.title}
      intro={archiveSection.intro}
      aside={
        <div className="flex flex-wrap gap-2">
          {counts.map(({ t, n }) => (
            <SmartLink key={t} href={`/archive?type=${t}`} className="chip">
              {ITEM_TYPE_LABELS[t]}s <span className="font-mono opacity-60">{n}</span>
            </SmartLink>
          ))}
          <SmartLink href="/archive" className="chip">
            Open full page ↗
          </SmartLink>
        </div>
      }
    >
      <ArchiveExplorer />
    </Section>
  );
}

/** "Services & Library": featured work, service tiers + comparison, then the full archive. */
export default function LibrarySection() {
  return (
    <>
      <FeaturedWork />
      <ServicesBlock />
      <LibraryBlock />
    </>
  );
}
