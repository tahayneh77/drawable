import { useMemo } from 'react';
import { useSiteData } from '../../lib/siteData';
import type { PortfolioItem } from '../../types/cms';
import { SmartLink } from './Navbar';
import Section from './Section';

/** Counts archive items matched by a card link such as /archive?tag=X or ?category=Y or ?type=Z. */
function countFor(href: string, items: PortfolioItem[]): number | null {
  const qIndex = href.indexOf('?');
  if (!href.startsWith('/archive') || qIndex === -1) return null;
  const params = new URLSearchParams(href.slice(qIndex + 1));
  const tag = params.get('tag');
  const category = params.get('category');
  const type = params.get('type');
  if (!tag && !category && !type) return null;
  return items.filter(
    (i) =>
      (!tag || i.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) &&
      (!category || i.category === category) &&
      (!type || i.type === type),
  ).length;
}

/** "Meet The Types" — category / archetype directory. */
export default function TypesDirectory() {
  const { config, items } = useSiteData();
  const { typesSection } = config;
  const cards = useMemo(() => typesSection.items.map((c) => ({ ...c, count: c.href ? countFor(c.href, items) : null })), [typesSection.items, items]);
  if (!cards.length) return null;

  return (
    <Section id="types" eyebrow={typesSection.eyebrow} title={typesSection.title} intro={typesSection.intro}>
      <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => {
          const inner = (
            <>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
                {c.count !== null && (
                  <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-muted">
                    {c.count} {c.count === 1 ? 'entry' : 'entries'}
                  </span>
                )}
              </div>
              <h3 className="mt-10 text-xl font-semibold tracking-tight transition-colors group-hover:text-accent">{c.name}</h3>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">{c.description}</p>
              {c.href && (
                <span className="mt-auto pt-6 text-xs text-muted transition-colors group-hover:text-ink">
                  See examples <span aria-hidden>→</span>
                </span>
              )}
            </>
          );
          const cls = 'group flex min-h-[220px] flex-col bg-paper p-6 transition-colors hover:bg-surface sm:p-7';
          return c.href ? (
            <SmartLink key={`${c.name}-${i}`} href={c.href} className={cls}>
              {inner}
            </SmartLink>
          ) : (
            <div key={`${c.name}-${i}`} className={cls}>
              {inner}
            </div>
          );
        })}
      </div>
    </Section>
  );
}
