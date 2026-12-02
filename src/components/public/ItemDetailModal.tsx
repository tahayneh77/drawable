import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { PortfolioItem } from '../../types/cms';
import { ITEM_TYPE_LABELS } from '../../types/cms';
import { allImages, parseBody } from '../../lib/items';
import { describeExternalUrl, resolveAssetPath } from '../../lib/assets';
import SmartImage from './SmartImage';
import { useItemHref } from './ItemCard';

interface Props {
  item: PortfolioItem | null;
  requestedId: string;
  items: PortfolioItem[];
  /** True while the archive is still loading, so a deep link does not flash "not available". */
  loading?: boolean;
  onClose: () => void;
}

function fileLabel(path: string) {
  const name = path.split('/').pop() ?? path;
  return decodeURIComponent(name.replace(/\.[a-z0-9]+$/i, '')).replace(/[-_]+/g, ' ');
}

function Lightbox({ images, index, onIndex, onClose, title }: { images: string[]; index: number; onIndex: (i: number) => void; onClose: () => void; title: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') onIndex((index + 1) % images.length);
      else if (e.key === 'ArrowLeft') onIndex((index - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [index, images.length, onClose, onIndex]);

  return (
    <div className="fixed inset-0 z-[70] flex animate-fade flex-col bg-black/95 text-white" role="dialog" aria-label="Image viewer">
      <div className="flex items-center justify-between px-4 py-3 font-mono text-xs uppercase tracking-wider text-white/70 sm:px-6">
        <span className="truncate">
          {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')} — {fileLabel(images[index])}
        </span>
        <div className="flex items-center gap-4">
          <a href={resolveAssetPath(images[index])} target="_blank" rel="noreferrer" className="hover:text-white">
            Open original
          </a>
          <button onClick={onClose} className="hover:text-white" aria-label="Close viewer">
            Close ✕
          </button>
        </div>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-2 pb-6 sm:px-16">
        <SmartImage key={images[index]} src={images[index]} alt={`${title} — image ${index + 1}`} fit="contain" className="h-full w-full !bg-transparent" eager />
        {images.length > 1 && (
          <>
            <button
              onClick={() => onIndex((index - 1 + images.length) % images.length)}
              className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:left-4"
              aria-label="Previous image"
            >
              ←
            </button>
            <button
              onClick={() => onIndex((index + 1) % images.length)}
              className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:right-4"
              aria-label="Next image"
            >
              →
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => setActive(0), [images]);
  useEffect(() => {
    // Scroll only the thumbnail strip horizontally (scrollIntoView would also scroll the dialog).
    const strip = stripRef.current;
    const thumb = strip?.querySelector<HTMLElement>(`[data-idx="${active}"]`);
    if (!strip || !thumb) return;
    const left = thumb.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + thumb.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: left - 8, behavior: 'smooth' });
    }
  }, [active]);

  if (!images.length) return null;
  const go = (d: number) => setActive((a) => (a + d + images.length) % images.length);

  return (
    <div>
      <div className="group relative">
        <button onClick={() => setLightbox(true)} className="block w-full cursor-zoom-in" aria-label="Open image full screen">
          <SmartImage
            key={images[active]}
            src={images[active]}
            alt={`${title} — ${fileLabel(images[active])}`}
            label={fileLabel(images[active])}
            className="aspect-[16/10] rounded-xl border border-line"
            fit="cover"
            eager
          />
        </button>
        {images.length > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 text-ink opacity-0 shadow-sm backdrop-blur transition-opacity hover:bg-paper focus:opacity-100 group-hover:opacity-100"
              aria-label="Previous image"
            >
              ←
            </button>
            <button
              onClick={() => go(1)}
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 text-ink opacity-0 shadow-sm backdrop-blur transition-opacity hover:bg-paper focus:opacity-100 group-hover:opacity-100"
              aria-label="Next image"
            >
              →
            </button>
          </>
        )}
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-paper/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-ink backdrop-blur">
          {String(active + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
        </span>
      </div>

      {images.length > 1 && (
        <div ref={stripRef} className="scrollbar-none mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={src}
              data-idx={i}
              onClick={() => setActive(i)}
              className={`w-28 shrink-0 overflow-hidden rounded-lg border-2 transition-colors sm:w-32 ${i === active ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100'}`}
              aria-label={`Show image ${i + 1}`}
            >
              <SmartImage src={src} alt="" label={String(i + 1).padStart(2, '0')} className="aspect-[4/3]" />
            </button>
          ))}
        </div>
      )}

      {lightbox && <Lightbox images={images} index={active} onIndex={setActive} onClose={() => setLightbox(false)} title={title} />}
    </div>
  );
}

export default function ItemDetailModal({ item, requestedId, items, loading = false, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      window.prompt('Copy this link:', window.location.href);
    }
  };
  const hrefFor = useItemHref();

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose],
  );

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', handleKey);
    };
  }, [handleKey]);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [requestedId]);

  const images = useMemo(() => (item ? allImages(item) : []), [item]);
  const blocks = useMemo(() => (item ? parseBody(item.body) : []), [item]);
  const related = useMemo(() => {
    if (!item) return [];
    return items
      .filter((i) => i.id !== item.id)
      .map((i) => ({ i, score: (i.category === item.category ? 2 : 0) + i.tags.filter((t) => item.tags.includes(t)).length }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.i.year - a.i.year)
      .slice(0, 3)
      .map((x) => x.i);
  }, [item, items]);

  const links = item
    ? [
        ...(item.externalUrl ? [{ label: describeExternalUrl(item.externalUrl), url: item.externalUrl }] : []),
        ...(item.externalLinks ?? []).map((l) => ({ label: l.label || describeExternalUrl(l.url), url: l.url })),
      ]
    : [];

  return (
    <div className="fixed inset-0 z-50 flex animate-fade justify-end bg-ink/40 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="item-title"
        className="relative h-full w-full overflow-y-auto bg-paper shadow-2xl outline-none lg:w-[min(1180px,92vw)]"
      >
        {/* Toolbar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 backdrop-blur-md sm:px-8">
          <p className="truncate font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            {item ? `${ITEM_TYPE_LABELS[item.type]} · ${item.id}` : loading ? 'Loading…' : 'Not found'}
          </p>
          <div className="flex items-center gap-2">
            {item && (
              <button
                className="btn-ghost btn-sm hidden sm:inline-flex"
                onClick={() => void copyLink()}
                title="Copy link to this entry"
                aria-live="polite"
              >
                {copied ? 'Copied ✓' : 'Copy link'}
              </button>
            )}
            <button onClick={onClose} className="btn-outline btn-sm" aria-label="Close">
              Close ✕
            </button>
          </div>
        </div>

        {!item && loading ? (
          <div className="px-6 py-24 text-center sm:px-10">
            <p className="eyebrow">Loading entry…</p>
          </div>
        ) : !item ? (
          <div className="px-6 py-24 text-center sm:px-10">
            <p className="display text-3xl">This entry is not available.</p>
            <p className="mt-3 text-muted">It may be a draft or may have been removed from the archive.</p>
            <button className="btn-primary mt-8" onClick={onClose}>
              Back
            </button>
          </div>
        ) : (
          <article className="px-4 pb-24 pt-10 sm:px-8 lg:px-12">
            <header className="max-w-4xl">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                <span className="text-accent">{ITEM_TYPE_LABELS[item.type]}</span>
                <span>{item.category}</span>
                <span>{item.year}</span>
                <span>{item.readTimeMinutes} min read</span>
              </div>
              <h1 id="item-title" className="display mt-5 text-balance text-3xl leading-[1.04] sm:text-5xl">
                {item.title}
              </h1>
              {item.summary && <p className="mt-6 max-w-3xl text-pretty font-serif text-xl leading-relaxed text-ink/80 sm:text-2xl">{item.summary}</p>}
            </header>

            {images.length > 0 && (
              <div className="mt-10">
                <Gallery images={images} title={item.title} />
              </div>
            )}

            <div className="mt-14 grid gap-12 lg:grid-cols-12">
              <aside className="lg:col-span-4">
                <dl className="divide-y divide-line border-y border-line text-sm lg:sticky lg:top-20">
                  {item.clientOrContext && (
                    <div className="py-4">
                      <dt className="eyebrow">Client / Context</dt>
                      <dd className="mt-1.5">{item.clientOrContext}</dd>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4 py-4">
                    <div>
                      <dt className="eyebrow">Year</dt>
                      <dd className="mt-1.5 font-mono">{item.year}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow">Type</dt>
                      <dd className="mt-1.5">{ITEM_TYPE_LABELS[item.type]}</dd>
                    </div>
                  </div>
                  <div className="py-4">
                    <dt className="eyebrow">Category</dt>
                    <dd className="mt-1.5">
                      <Link className="underline decoration-line underline-offset-4 hover:decoration-ink" to={`/archive?category=${encodeURIComponent(item.category)}`}>
                        {item.category}
                      </Link>
                    </dd>
                  </div>
                  {item.tags.length > 0 && (
                    <div className="py-4">
                      <dt className="eyebrow">Tags</dt>
                      <dd className="mt-2.5 flex flex-wrap gap-1.5">
                        {item.tags.map((t) => (
                          <Link key={t} to={`/archive?tag=${encodeURIComponent(t)}`} className="chip">
                            {t}
                          </Link>
                        ))}
                      </dd>
                    </div>
                  )}
                  {links.length > 0 && (
                    <div className="py-4">
                      <dt className="eyebrow">Links</dt>
                      <dd className="mt-2.5 space-y-2">
                        {links.map((l, i) => (
                          <a
                            key={`${l.url}-${i}`}
                            href={l.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between gap-3 rounded-lg border border-line px-3.5 py-2.5 transition-colors hover:border-ink"
                          >
                            <span className="truncate">{l.label}</span>
                            <span aria-hidden>↗</span>
                          </a>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </aside>

              <div className="prose-ed max-w-[68ch] lg:col-span-8">
                {blocks.length === 0 && <p className="text-muted">No narrative has been written for this entry yet.</p>}
                {blocks.map((b, i) =>
                  b.kind === 'heading' ? (
                    <h3 key={i}>
                      <span className="mr-3 font-mono text-accent">{String(blocks.slice(0, i + 1).filter((x) => x.kind === 'heading').length).padStart(2, '0')}</span>
                      {b.text}
                    </h3>
                  ) : b.kind === 'list' ? (
                    <ul key={i}>
                      {b.items.map((li, j) => (
                        <li key={j}>{li}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={i}>{b.text}</p>
                  ),
                )}
              </div>
            </div>

            {related.length > 0 && (
              <section className="mt-20 border-t border-line pt-10">
                <p className="eyebrow">Related in the archive</p>
                <div className="mt-6 grid gap-6 sm:grid-cols-3">
                  {related.map((r) => (
                    <Link key={r.id} to={hrefFor(r.id)} preventScrollReset className="group">
                      <SmartImage src={r.coverImage} alt="" className="aspect-[4/3] rounded-lg border border-line" label={ITEM_TYPE_LABELS[r.type]} />
                      <p className="mt-3 font-mono text-[10.5px] uppercase tracking-wider text-muted">
                        {ITEM_TYPE_LABELS[r.type]} · {r.year}
                      </p>
                      <p className="mt-1 font-semibold leading-snug tracking-tight group-hover:text-accent">{r.title}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>
        )}
      </div>
    </div>
  );
}
