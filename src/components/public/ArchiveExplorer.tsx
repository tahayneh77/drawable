import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSiteData } from '../../lib/siteData';
import { matchesQuery, searchHaystack } from '../../lib/items';
import { ITEM_TYPES, ITEM_TYPE_LABELS, type ItemType } from '../../types/cms';
import ItemCard from './ItemCard';

export const PAGE_SIZE = 12;

type SortKey = 'year-desc' | 'year-asc' | 'title';
const SORT_LABELS: Record<SortKey, string> = {
  'year-desc': 'Newest first',
  'year-asc': 'Oldest first',
  title: 'Title A–Z',
};

/** Page numbers with ellipses: 1 … 4 5 6 … 12 */
function pageList(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | '…')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) out.push('…');
  for (let p = start; p <= end; p++) out.push(p);
  if (end < total - 1) out.push('…');
  out.push(total);
  return out;
}

export default function ArchiveExplorer() {
  const { items, loading } = useSiteData();
  const [params, setParams] = useSearchParams();
  const topRef = useRef<HTMLDivElement>(null);
  const [showAllTags, setShowAllTags] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>(() => {
    try {
      return localStorage.getItem('dg:archive-view') === 'list' ? 'list' : 'grid';
    } catch {
      return 'grid';
    }
  });

  // URL-driven state (shareable, back-button friendly)
  const q = params.get('q') ?? '';
  const type = (params.get('type') ?? '') as ItemType | '';
  const category = params.get('category') ?? '';
  const tags = params.getAll('tag');
  const yearFilter = params.get('year') ?? '';
  const sort = (params.get('sort') as SortKey) || 'year-desc';
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1);

  const [qInput, setQInput] = useState(q);
  useEffect(() => setQInput(q), [q]);

  const update = (mutate: (p: URLSearchParams) => void, resetPage = true) => {
    // Read the live URL, not the render-time `params`, so debounced and back-to-back updates never drop each other's changes.
    const next = new URLSearchParams(window.location.search);
    mutate(next);
    if (resetPage) next.delete('page');
    setParams(next, { replace: true, preventScrollReset: true });
  };

  // Real-time search with a tiny debounce so URL updates don't thrash on fast typing.
  useEffect(() => {
    if (qInput === q) return;
    const t = window.setTimeout(() => update((p) => (qInput.trim() ? p.set('q', qInput) : p.delete('q'))), 120);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qInput]);

  const indexed = useMemo(() => items.map((item) => ({ item, hay: searchHaystack(item) })), [items]);

  // Base set for facet counts: everything matching search + type (so counts stay meaningful).
  const searched = useMemo(
    () => indexed.filter(({ item, hay }) => (!q || matchesQuery(hay, q)) && (!type || item.type === type)),
    [indexed, q, type],
  );

  const facets = useMemo(() => {
    const cats = new Map<string, number>();
    const tagMap = new Map<string, number>();
    const yrs = new Map<number, number>();
    for (const { item } of searched) {
      cats.set(item.category, (cats.get(item.category) ?? 0) + 1);
      yrs.set(item.year, (yrs.get(item.year) ?? 0) + 1);
      for (const t of item.tags) tagMap.set(t, (tagMap.get(t) ?? 0) + 1);
    }
    return {
      categories: [...cats.entries()].sort((a, b) => a[0].localeCompare(b[0])),
      tags: [...tagMap.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
      years: [...yrs.keys()].sort((a, b) => b - a),
    };
  }, [searched]);

  const typeCounts = useMemo(() => {
    const base = indexed.filter(({ hay }) => !q || matchesQuery(hay, q));
    return Object.fromEntries(ITEM_TYPES.map((t) => [t, base.filter(({ item }) => item.type === t).length])) as Record<ItemType, number>;
  }, [indexed, q]);

  const results = useMemo(() => {
    const filtered = searched
      .map(({ item }) => item)
      .filter(
        (item) =>
          (!category || item.category === category) &&
          (!yearFilter || String(item.year) === yearFilter) &&
          tags.every((t) => item.tags.includes(t)),
      );
    return filtered.sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title);
      if (sort === 'year-asc') return a.year - b.year || a.title.localeCompare(b.title);
      return b.year - a.year || a.title.localeCompare(b.title);
    });
    // tags is derived from params each render; join for a stable dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searched, category, yearFilter, tags.join('|'), sort]);

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = results.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const activeFilters = (q ? 1 : 0) + (type ? 1 : 0) + (category ? 1 : 0) + (yearFilter ? 1 : 0) + tags.length;

  const goToPage = (p: number) => {
    update((next) => (p <= 1 ? next.delete('page') : next.set('page', String(p))), false);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleTag = (t: string) =>
    update((p) => {
      const current = p.getAll('tag');
      p.delete('tag');
      (current.includes(t) ? current.filter((x) => x !== t) : [...current, t]).forEach((x) => p.append('tag', x));
    });

  const setViewMode = (v: 'grid' | 'list') => {
    setView(v);
    try {
      localStorage.setItem('dg:archive-view', v);
    } catch {
      /* ignore */
    }
  };

  const visibleTags = showAllTags ? facets.tags : facets.tags.slice(0, 14);

  return (
    <div ref={topRef} className="scroll-mt-24">
      {/* Search + controls */}
      <div className="sticky top-[76px] z-20 -mx-4 border-y border-line bg-paper/90 px-4 py-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search the archive</span>
            <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Search titles, tags, clients, scope…"
              className="input rounded-full py-3 pl-11 pr-4 text-base"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-full border border-line p-1" role="group" aria-label="Filter by type">
              <button
                className={`rounded-full px-3.5 py-1.5 text-xs transition-colors ${!type ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`}
                onClick={() => update((p) => p.delete('type'))}
              >
                All
              </button>
              {ITEM_TYPES.map((t) => (
                <button
                  key={t}
                  className={`rounded-full px-3.5 py-1.5 text-xs transition-colors ${type === t ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`}
                  onClick={() => update((p) => (type === t ? p.delete('type') : p.set('type', t)))}
                >
                  {ITEM_TYPE_LABELS[t]} <span className="font-mono opacity-60">{typeCounts[t]}</span>
                </button>
              ))}
            </div>
            <select
              aria-label="Sort"
              className="input w-auto rounded-full py-2 pr-8 text-xs"
              value={sort}
              onChange={(e) => update((p) => (e.target.value === 'year-desc' ? p.delete('sort') : p.set('sort', e.target.value)), false)}
            >
              {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
                <option key={k} value={k}>
                  {SORT_LABELS[k]}
                </option>
              ))}
            </select>
            <div className="hidden rounded-full border border-line p-1 sm:flex" role="group" aria-label="View">
              {(['grid', 'list'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setViewMode(v)}
                  className={`rounded-full px-3 py-1.5 text-xs capitalize ${view === v ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Facets */}
        <aside className="space-y-9 lg:col-span-3">
          <div>
            <p className="eyebrow mb-3">Category</p>
            <ul className="space-y-0.5">
              <li>
                <button
                  onClick={() => update((p) => p.delete('category'))}
                  className={`flex w-full justify-between rounded-md px-2 py-1.5 text-left text-sm ${!category ? 'bg-ink/5 text-ink' : 'text-muted hover:text-ink'}`}
                >
                  All categories <span className="font-mono text-xs">{searched.length}</span>
                </button>
              </li>
              {facets.categories.map(([c, n]) => (
                <li key={c}>
                  <button
                    onClick={() => update((p) => (category === c ? p.delete('category') : p.set('category', c)))}
                    className={`flex w-full justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm ${category === c ? 'bg-ink/5 text-ink' : 'text-muted hover:text-ink'}`}
                  >
                    <span>{c}</span> <span className="font-mono text-xs">{n}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-3">Year</p>
            <div className="flex flex-wrap gap-1.5">
              {facets.years.map((y) => (
                <button
                  key={y}
                  onClick={() => update((p) => (yearFilter === String(y) ? p.delete('year') : p.set('year', String(y))))}
                  className={`chip font-mono ${yearFilter === String(y) ? 'chip-active' : ''}`}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow mb-3">Tags</p>
            <div className="flex flex-wrap gap-1.5">
              {visibleTags.map(([t, n]) => (
                <button key={t} onClick={() => toggleTag(t)} className={`chip ${tags.includes(t) ? 'chip-active' : ''}`}>
                  {t} <span className="font-mono opacity-60">{n}</span>
                </button>
              ))}
              {tags
                .filter((t) => !facets.tags.some(([x]) => x === t))
                .map((t) => (
                  <button key={t} onClick={() => toggleTag(t)} className="chip chip-active">
                    {t} ×
                  </button>
                ))}
            </div>
            {facets.tags.length > 14 && (
              <button className="mt-3 text-xs text-muted underline underline-offset-4 hover:text-ink" onClick={() => setShowAllTags((s) => !s)}>
                {showAllTags ? 'Show fewer' : `Show all ${facets.tags.length} tags`}
              </button>
            )}
          </div>
        </aside>

        {/* Results */}
        <div className="lg:col-span-9">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted" aria-live="polite">
              <span className="font-mono text-ink">{results.length}</span> {results.length === 1 ? 'entry' : 'entries'}
              {results.length > PAGE_SIZE && (
                <>
                  {' '}
                  · showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, results.length)}
                </>
              )}
            </p>
            {activeFilters > 0 && (
              <button
                className="text-xs text-muted underline underline-offset-4 hover:text-ink"
                onClick={() => {
                  setQInput('');
                  setParams(new URLSearchParams(), { replace: true, preventScrollReset: true });
                }}
              >
                Clear {activeFilters} filter{activeFilters > 1 ? 's' : ''}
              </button>
            )}
          </div>

          {loading && !items.length ? (
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, k) => (
                <div key={k} className="aspect-[4/3] animate-pulse rounded-xl bg-ink/5" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="card px-6 py-16 text-center">
              <p className="display text-2xl">No entries match.</p>
              <p className="mt-2 text-muted">Try a broader keyword or remove a filter.</p>
            </div>
          ) : view === 'grid' ? (
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
              {pageItems.map((item, i) => (
                <ItemCard key={item.id} item={item} index={(safePage - 1) * PAGE_SIZE + i} />
              ))}
            </div>
          ) : (
            <div className="border-t border-line">
              {pageItems.map((item) => (
                <ItemCard key={item.id} item={item} variant="list" />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-16 flex items-center justify-between gap-4 border-t border-line pt-6" aria-label="Pagination">
              <button className="btn-outline btn-sm" disabled={safePage <= 1} onClick={() => goToPage(safePage - 1)}>
                ← Prev
              </button>
              <ol className="flex items-center gap-1">
                {pageList(safePage, totalPages).map((p, i) =>
                  p === '…' ? (
                    <li key={`gap-${i}`} className="px-2 font-mono text-xs text-muted">
                      …
                    </li>
                  ) : (
                    <li key={p}>
                      <button
                        onClick={() => goToPage(p)}
                        aria-current={p === safePage ? 'page' : undefined}
                        className={`grid h-9 min-w-9 place-items-center rounded-full px-2 font-mono text-xs ${
                          p === safePage ? 'bg-ink text-paper' : 'text-muted hover:bg-ink/5 hover:text-ink'
                        }`}
                      >
                        {String(p).padStart(2, '0')}
                      </button>
                    </li>
                  ),
                )}
              </ol>
              <button className="btn-outline btn-sm" disabled={safePage >= totalPages} onClick={() => goToPage(safePage + 1)}>
                Next →
              </button>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
