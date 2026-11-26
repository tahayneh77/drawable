import { Link, useLocation, useSearchParams } from 'react-router-dom';
import type { PortfolioItem } from '../../types/cms';
import { ITEM_TYPE_LABELS } from '../../types/cms';
import SmartImage from './SmartImage';

/** Builds a link that opens the detail reader (?item=id) on the current page. */
export function useItemHref() {
  const location = useLocation();
  const [params] = useSearchParams();
  return (id: string) => {
    const next = new URLSearchParams(params);
    next.set('item', id);
    return `${location.pathname}?${next.toString()}`;
  };
}

interface ItemCardProps {
  item: PortfolioItem;
  index?: number;
  variant?: 'grid' | 'large' | 'list';
}

export default function ItemCard({ item, index, variant = 'grid' }: ItemCardProps) {
  const href = useItemHref();
  const number = index !== undefined ? String(index + 1).padStart(2, '0') : null;

  if (variant === 'list') {
    return (
      <Link
        to={href(item.id)}
        preventScrollReset
        className="group grid grid-cols-[64px_1fr] items-center gap-4 border-b border-line py-4 sm:grid-cols-[96px_1fr_auto] sm:gap-6"
      >
        <SmartImage src={item.coverImage} alt="" className="aspect-[4/3] rounded-md" label={item.type} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] uppercase tracking-wider text-muted">
            <span>{ITEM_TYPE_LABELS[item.type]}</span>
            <span aria-hidden>·</span>
            <span>{item.category}</span>
          </div>
          <h3 className="mt-1 truncate text-base font-semibold tracking-tight transition-colors group-hover:text-accent sm:text-lg">
            {item.title}
          </h3>
          <p className="mt-1 line-clamp-1 hidden text-sm text-muted sm:block">{item.summary}</p>
        </div>
        <span className="hidden font-mono text-sm text-muted sm:block">{item.year}</span>
      </Link>
    );
  }

  const large = variant === 'large';
  return (
    <Link to={href(item.id)} preventScrollReset className="group flex h-full flex-col">
      <div className="relative">
        <SmartImage
          src={item.coverImage}
          alt={item.title}
          label={`${ITEM_TYPE_LABELS[item.type]} — cover`}
          className={`rounded-xl border border-line transition-transform duration-500 ${large ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}
        />
        {item.featured && (
          <span className="absolute left-3 top-3 rounded-full bg-paper/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-ink backdrop-blur">
            Featured
          </span>
        )}
      </div>
      <div className="mt-5 flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-wider text-muted">
        {number && <span className="text-ink">{number}</span>}
        <span>{ITEM_TYPE_LABELS[item.type]}</span>
        <span aria-hidden className="h-px flex-1 bg-line" />
        <span>{item.year}</span>
      </div>
      <h3
        className={`mt-3 text-balance font-semibold tracking-tight transition-colors group-hover:text-accent ${
          large ? 'text-2xl leading-tight sm:text-3xl' : 'text-lg leading-snug'
        }`}
      >
        {item.title}
      </h3>
      <p className={`mt-2 text-pretty text-muted ${large ? 'line-clamp-3 text-base' : 'line-clamp-2 text-sm'}`}>{item.summary}</p>
      <div className="mt-auto flex items-center gap-2 pt-4 text-xs text-muted">
        <span>{item.category}</span>
        <span aria-hidden>·</span>
        <span>{item.readTimeMinutes} min read</span>
      </div>
    </Link>
  );
}
