import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../../lib/siteData';
import { ITEM_TYPE_LABELS } from '../../types/cms';
import { useItemHref } from './ItemCard';
import Section from './Section';
import SmartImage from './SmartImage';

/**
 * "In Their Words" — horizontally scrolling proof strip.
 * Shows testimonials from the CMS; when none have been added it shows
 * highlights from featured projects instead (so nothing is invented).
 */
export default function ProofStrip() {
  const { config, items } = useSiteData();
  const { testimonialsSection } = config;
  const scroller = useRef<HTMLDivElement>(null);
  const hrefFor = useItemHref();

  const quotes = testimonialsSection.items.filter((t) => t.quote.trim());
  const highlights = items
    .filter((i) => i.featured)
    .sort((a, b) => b.year - a.year)
    .slice(0, 6);
  if (!quotes.length && !highlights.length) return null;

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 440), behavior: 'smooth' });
  };

  const controls = (
    <div className="flex items-center gap-2">
      <span className="mr-2 hidden text-xs text-muted sm:inline">Scroll to read more</span>
      <button className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-ink" onClick={() => scrollBy(-1)} aria-label="Scroll left">
        ←
      </button>
      <button className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-ink" onClick={() => scrollBy(1)} aria-label="Scroll right">
        →
      </button>
    </div>
  );

  return (
    <Section id="proof" eyebrow={testimonialsSection.eyebrow} title={testimonialsSection.title} intro={testimonialsSection.intro} aside={controls} tone="surface">
      <div
        ref={scroller}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10"
        tabIndex={0}
        aria-label="Testimonials and project highlights"
      >
        {quotes.map((t, i) => (
          <figure key={`q-${i}`} className="flex w-[85%] shrink-0 snap-start flex-col rounded-3xl border border-line bg-paper p-7 sm:w-[420px] sm:p-8">
            <span aria-hidden className="font-serif text-6xl leading-none text-accent">
              “
            </span>
            <blockquote className="mt-2 flex-1 text-pretty font-serif text-xl leading-relaxed text-ink/90">{t.quote}</blockquote>
            <figcaption className="mt-8 border-t border-line pt-5">
              <p className="font-semibold tracking-tight">{t.name}</p>
              <p className="mt-0.5 text-sm text-muted">{[t.role, t.context].filter(Boolean).join(' · ')}</p>
            </figcaption>
          </figure>
        ))}

        {highlights.map((item) => (
          <Link
            key={item.id}
            to={hrefFor(item.id)}
            preventScrollReset
            className="group flex w-[85%] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-line bg-paper sm:w-[420px]"
          >
            <SmartImage src={item.coverImage} alt={item.title} label="Project highlight" className="aspect-[16/9]" />
            <div className="flex flex-1 flex-col p-7">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-muted">
                Project highlight · {ITEM_TYPE_LABELS[item.type]} · {item.year}
              </p>
              <p className="mt-3 text-pretty text-lg font-semibold leading-snug tracking-tight group-hover:text-accent">{item.title}</p>
              <p className="mt-2 line-clamp-3 text-sm text-muted">{item.summary}</p>
              {item.clientOrContext && <p className="mt-auto pt-5 text-xs text-muted">For {item.clientOrContext}</p>}
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}
