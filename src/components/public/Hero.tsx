import { useMemo } from 'react';
import { useSiteData } from '../../lib/siteData';
import { ITEM_TYPES, ITEM_TYPE_LABELS } from '../../types/cms';
import { SmartLink } from './Navbar';

export default function Hero() {
  const { config, items } = useSiteData();
  const { hero } = config;

  const counts = useMemo(
    () => ITEM_TYPES.map((t) => ({ type: t, count: items.filter((i) => i.type === t).length })),
    [items],
  );
  const years = items.map((i) => i.year);
  const span = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : '—';

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="container-ed grid gap-12 pb-16 pt-14 sm:pt-20 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-28">
        <div className="lg:col-span-8">
          <p className="eyebrow animate-fade-up">{hero.eyebrow}</p>
          <h1
            className="display mt-6 animate-fade-up text-balance text-[2.75rem] leading-[0.98] sm:text-7xl lg:text-[6.25rem]"
            style={{ animationDelay: '60ms' }}
          >
            {hero.headline}
          </h1>
          <p
            className="mt-8 max-w-2xl animate-fade-up text-pretty text-lg leading-relaxed text-muted sm:text-xl"
            style={{ animationDelay: '120ms' }}
          >
            {hero.summary}
          </p>
          <div className="mt-10 flex animate-fade-up flex-wrap gap-3" style={{ animationDelay: '180ms' }}>
            {hero.primaryCta.label && (
              <SmartLink href={hero.primaryCta.href} className="btn-primary">
                {hero.primaryCta.label}
                <span aria-hidden>→</span>
              </SmartLink>
            )}
            {hero.secondaryCta.label && (
              <SmartLink href={hero.secondaryCta.href} className="btn-outline">
                {hero.secondaryCta.label}
              </SmartLink>
            )}
          </div>
        </div>

        <aside className="animate-fade-up lg:col-span-4 lg:pt-2" style={{ animationDelay: '240ms' }}>
          <dl className="divide-y divide-line border-y border-line">
            {hero.meta.map((m, i) => (
              <div key={`${m.label}-${i}`} className="grid grid-cols-[88px_1fr] gap-4 py-4">
                <dt className="eyebrow pt-0.5">{m.label}</dt>
                <dd className="text-sm">{m.value}</dd>
              </div>
            ))}
            <div className="grid grid-cols-[88px_1fr] gap-4 py-4">
              <dt className="eyebrow pt-0.5">Archive</dt>
              <dd className="text-sm">
                <span className="font-mono">{items.length}</span> entries · <span className="font-mono">{span}</span>
                <span className="mt-2 flex flex-wrap gap-1.5">
                  {counts.map((c) => (
                    <span key={c.type} className="tag">
                      {ITEM_TYPE_LABELS[c.type]} {c.count}
                    </span>
                  ))}
                </span>
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
