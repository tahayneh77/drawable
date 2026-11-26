import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../../lib/siteData';
import { allImages } from '../../lib/items';
import { ITEM_TYPES, ITEM_TYPE_LABELS } from '../../types/cms';
import { useItemHref } from './ItemCard';
import { SmartLink } from './Navbar';
import { Accent, plain } from './Section';
import SmartImage from './SmartImage';

/** Showcase: a featured project framed like a drawing sheet, with clickable sheet tabs. */
function Showcase() {
  const { config, items } = useSiteData();
  const hrefFor = useItemHref();
  const [sheet, setSheet] = useState(0);

  const item = useMemo(() => {
    const byId = config.hero.showcaseItemId ? items.find((i) => i.id === config.hero.showcaseItemId) : undefined;
    return byId ?? [...items].filter((i) => i.featured).sort((a, b) => b.year - a.year)[0] ?? items[0];
  }, [items, config.hero.showcaseItemId]);

  if (!item) return <div className="aspect-[4/3] animate-pulse rounded-[2rem] bg-ink/5" />;

  const images = allImages(item).slice(0, 5);
  const current = images[Math.min(sheet, images.length - 1)] ?? '';
  const sheetName = (p: string) =>
    decodeURIComponent((p.split('/').pop() ?? '').replace(/\.[a-z0-9]+$/i, ''))
      .replace(/[-_]+/g, ' ')
      .trim();

  return (
    <figure className="relative">
      <div aria-hidden className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-accent/10 via-transparent to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-[0_30px_80px_-40px_rgb(0_0_0/0.35)]">
        <Link to={hrefFor(item.id)} preventScrollReset className="group block">
          <SmartImage key={current} src={current} alt={item.title} label={sheetName(current) || 'Cover'} eager className="aspect-[4/3] border-b border-line" />
        </Link>
        {/* Title block, as on a drawing sheet */}
        <div className="grid grid-cols-[1fr_auto] divide-x divide-line">
          <div className="min-w-0 p-5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              {ITEM_TYPE_LABELS[item.type]} · {item.category} · {item.year}
            </p>
            <Link to={hrefFor(item.id)} preventScrollReset className="mt-1.5 line-clamp-2 block font-semibold leading-snug tracking-tight hover:text-accent">
              {item.title}
            </Link>
          </div>
          <div className="flex flex-col justify-center px-5 text-right">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Sheet</p>
            <p className="font-mono text-lg">
              {String(Math.min(sheet, images.length - 1) + 1).padStart(2, '0')}
              <span className="text-muted">/{String(Math.max(1, images.length)).padStart(2, '0')}</span>
            </p>
          </div>
        </div>
        {images.length > 1 && (
          <div className="scrollbar-none flex gap-1 overflow-x-auto border-t border-line p-2" role="tablist" aria-label="Sheets">
            {images.map((p, i) => (
              <button
                key={p}
                role="tab"
                aria-selected={i === sheet}
                onClick={() => setSheet(i)}
                className={`shrink-0 truncate rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                  i === sheet ? 'bg-ink text-paper' : 'text-muted hover:bg-ink/5 hover:text-ink'
                }`}
              >
                {sheetName(p).slice(0, 22) || `Sheet ${i + 1}`}
              </button>
            ))}
          </div>
        )}
      </div>
    </figure>
  );
}

/** Editorial hero band: statement headline, 2-line summary, CTAs, showcase, index strip. */
export default function Hero() {
  const { config, items } = useSiteData();
  const { hero } = config;

  const counts = useMemo(() => ITEM_TYPES.map((t) => ({ type: t, count: items.filter((i) => i.type === t).length })), [items]);

  return (
    <section className="relative overflow-hidden" aria-label={plain(hero.headline)}>
      {/* Faint drafting grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.5] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
        style={{
          backgroundImage:
            'linear-gradient(rgb(var(--line) / 0.6) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--line) / 0.6) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />
      <div className="container-ed grid items-center gap-14 pb-16 pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-12 lg:pb-24 lg:pt-20">
        <div className="lg:col-span-6 xl:col-span-7">
          <p className="kicker animate-fade-up">{hero.eyebrow}</p>
          <h1 className="display mt-6 animate-fade-up text-balance text-[2.9rem] leading-[0.98] sm:text-7xl xl:text-[5.5rem]" style={{ animationDelay: '60ms' }}>
            <Accent text={hero.headline} />
          </h1>
          <p className="mt-7 max-w-xl animate-fade-up text-pretty text-lg leading-relaxed text-muted sm:text-xl" style={{ animationDelay: '120ms' }}>
            {hero.summary}
          </p>
          <div className="mt-10 flex animate-fade-up flex-wrap gap-3" style={{ animationDelay: '180ms' }}>
            {hero.primaryCta.label && (
              <SmartLink href={hero.primaryCta.href} className="btn-accent px-6 py-3">
                {hero.primaryCta.label}
              </SmartLink>
            )}
            {hero.secondaryCta.label && (
              <SmartLink href={hero.secondaryCta.href} className="btn-outline px-6 py-3">
                {hero.secondaryCta.label} <span aria-hidden>→</span>
              </SmartLink>
            )}
          </div>
        </div>

        <div className="animate-fade-up lg:col-span-6 xl:col-span-5" style={{ animationDelay: '240ms' }}>
          <Showcase />
        </div>
      </div>

      {/* Index strip */}
      <div className="container-ed pb-6">
        <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {hero.meta.map((m, i) => (
            <div key={`${m.label}-${i}`} className="bg-paper px-5 py-4">
              <dt className="eyebrow">{m.label}</dt>
              <dd className="mt-1.5 text-sm">{m.value}</dd>
            </div>
          ))}
          <div className="bg-paper px-5 py-4">
            <dt className="eyebrow">Archive</dt>
            <dd className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm">
              <span className="mr-1 font-mono">{items.length}</span>
              {counts.map((c) => (
                <Link key={c.type} to={`/archive?type=${c.type}`} className="tag hover:text-ink">
                  {ITEM_TYPE_LABELS[c.type]} {c.count}
                </Link>
              ))}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
