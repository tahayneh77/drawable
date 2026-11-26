import { useEffect, useMemo, useState } from 'react';
import { ITEM_TYPES, ITEM_TYPE_LABELS, type ItemType, type PortfolioItem } from '../../types/cms';
import { deleteItem, describeError, fetchAllItems, patchItem } from '../../lib/storage';
import { emptyItem, matchesQuery, searchHaystack } from '../../lib/items';
import SmartImage from '../public/SmartImage';
import ItemEditor from './ItemEditor';
import { Notice, Toggle, formatDate } from './ui';

const PAGE = 25;
type StatusFilter = 'all' | 'published' | 'draft' | 'featured';
type SortKey = 'year' | 'title' | 'updated';

export default function ArchiveManager({ onChanged }: { onChanged?: () => void }) {
  const [items, setItems] = useState<PortfolioItem[] | null>(null);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [type, setType] = useState<ItemType | ''>('');
  const [sort, setSort] = useState<SortKey>('year');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<{ item: PortfolioItem; isNew: boolean } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = () =>
    fetchAllItems()
      .then((list) => {
        setItems(list);
        setError('');
      })
      .catch((e) => setError(describeError(e)));

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => setPage(1), [q, status, type, sort]);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(''), 3500);
    return () => window.clearTimeout(t);
  }, [flash]);

  const stats = useMemo(() => {
    const list = items ?? [];
    return {
      all: list.length,
      published: list.filter((i) => i.status === 'published').length,
      draft: list.filter((i) => i.status === 'draft').length,
      featured: list.filter((i) => i.featured).length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const list = (items ?? []).filter(
      (i) =>
        (!q || matchesQuery(searchHaystack(i) + ' ' + i.id, q)) &&
        (!type || i.type === type) &&
        (status === 'all' || (status === 'featured' ? i.featured : i.status === status)),
    );
    return list.sort((a, b) =>
      sort === 'title' ? a.title.localeCompare(b.title) : sort === 'updated' ? (b.updatedAt ?? 0) - (a.updatedAt ?? 0) : b.year - a.year || a.title.localeCompare(b.title),
    );
  }, [items, q, type, status, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const rows = filtered.slice((page - 1) * PAGE, page * PAGE);
  const categories = useMemo(() => Array.from(new Set((items ?? []).map((i) => i.category))).sort(), [items]);
  const knownPaths = useMemo(() => Array.from(new Set((items ?? []).flatMap((i) => [i.coverImage, ...i.galleryImages]).filter(Boolean))), [items]);

  const quickPatch = async (item: PortfolioItem, p: Partial<Pick<PortfolioItem, 'status' | 'featured'>>) => {
    setBusy(item.id);
    // optimistic update
    setItems((list) => list?.map((i) => (i.id === item.id ? { ...i, ...p } : i)) ?? null);
    try {
      await patchItem(item.id, p);
      onChanged?.();
    } catch (e) {
      setItems((list) => list?.map((i) => (i.id === item.id ? item : i)) ?? null);
      setError(describeError(e));
    } finally {
      setBusy(null);
    }
  };

  const onDelete = async (item: PortfolioItem) => {
    if (!confirm(`Delete “${item.title}”?\n\nThis permanently removes the entry from the database. Images in /assets are not touched.`)) return;
    setBusy(item.id);
    try {
      await deleteItem(item.id);
      setItems((list) => list?.filter((i) => i.id !== item.id) ?? null);
      setFlash(`Deleted “${item.title}”.`);
      onChanged?.();
    } catch (e) {
      setError(describeError(e));
    } finally {
      setBusy(null);
    }
  };

  const duplicate = (item: PortfolioItem) =>
    setEditing({ item: { ...item, id: `${item.id}-copy`, title: `${item.title} (copy)`, status: 'draft', featured: false, createdAt: undefined, updatedAt: undefined }, isNew: true });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">02 · Portfolio & Articles</p>
          <h1 className="display mt-2 text-3xl sm:text-4xl">Archive manager</h1>
          <p className="mt-2 text-sm text-muted">Create, edit, publish and feature projects, case studies and articles.</p>
        </div>
        <button className="btn-primary" onClick={() => setEditing({ item: emptyItem(), isNew: true })}>
          + New entry
        </button>
      </header>

      {error && <Notice tone="error">{error}</Notice>}
      {flash && <Notice tone="success">{flash}</Notice>}

      <div className="flex flex-wrap gap-2">
        {(['all', 'published', 'draft', 'featured'] as StatusFilter[]).map((s) => (
          <button key={s} className={`chip capitalize ${status === s ? 'chip-active' : ''}`} onClick={() => setStatus(s)}>
            {s} <span className="font-mono opacity-60">{stats[s]}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input className="input sm:flex-1" placeholder="Search title, ID, tag, client…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input sm:w-44" value={type} onChange={(e) => setType(e.target.value as ItemType | '')}>
          <option value="">All types</option>
          {ITEM_TYPES.map((t) => (
            <option key={t} value={t}>
              {ITEM_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
        <select className="input sm:w-44" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
          <option value="year">Sort: Year</option>
          <option value="title">Sort: Title</option>
          <option value="updated">Sort: Last updated</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line text-left">
                {['Entry', 'Type', 'Year', 'Published', 'Featured', 'Updated', ''].map((h) => (
                  <th key={h} className="px-4 py-3 font-mono text-[10.5px] font-normal uppercase tracking-wider text-muted">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items === null && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted">
                    Loading…
                  </td>
                </tr>
              )}
              {items !== null && rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted">
                    No entries match.
                  </td>
                </tr>
              )}
              {rows.map((item) => (
                <tr key={item.id} className={`border-b border-line last:border-0 hover:bg-ink/[0.02] ${busy === item.id ? 'opacity-60' : ''}`}>
                  <td className="max-w-[380px] px-4 py-3">
                    <button className="flex w-full items-center gap-3 text-left" onClick={() => setEditing({ item, isNew: false })}>
                      <SmartImage src={item.coverImage} alt="" className="h-10 w-14 shrink-0 rounded" label="—" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium hover:text-accent">{item.title}</span>
                        <span className="block truncate font-mono text-[10.5px] text-muted">
                          {item.id} · {item.category}
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <span className="tag">{ITEM_TYPE_LABELS[item.type]}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{item.year}</td>
                  <td className="px-4 py-3">
                    <Toggle
                      checked={item.status === 'published'}
                      onChange={(v) => void quickPatch(item, { status: v ? 'published' : 'draft' })}
                      label={`Published: ${item.title}`}
                      disabled={busy === item.id}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Toggle checked={item.featured} onChange={(featured) => void quickPatch(item, { featured })} label={`Featured: ${item.title}`} disabled={busy === item.id} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">{formatDate(item.updatedAt)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button className="btn-ghost btn-sm" onClick={() => setEditing({ item, isNew: false })}>
                      Edit
                    </button>
                    <button className="btn-ghost btn-sm" onClick={() => duplicate(item)}>
                      Duplicate
                    </button>
                    <button className="btn-ghost btn-sm hover:!text-danger" onClick={() => void onDelete(item)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
            <span>
              {(page - 1) * PAGE + 1}–{Math.min(page * PAGE, filtered.length)} of {filtered.length}
            </span>
            <div className="flex gap-2">
              <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                ← Prev
              </button>
              <span className="self-center font-mono">
                {page} / {totalPages}
              </span>
              <button className="btn-outline btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {editing && (
        <ItemEditor
          key={editing.item.id || 'new'}
          initial={editing.item}
          isNew={editing.isNew}
          existingIds={(items ?? []).map((i) => i.id)}
          knownPaths={knownPaths}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setItems((list) => {
              const rest = (list ?? []).filter((i) => i.id !== saved.id);
              return [saved, ...rest];
            });
            setFlash(editing.isNew ? `Created “${saved.title}”.` : `Saved “${saved.title}”.`);
            setEditing(null);
            onChanged?.();
          }}
        />
      )}
    </div>
  );
}
