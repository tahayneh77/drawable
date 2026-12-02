import { useEffect, useMemo, useState } from 'react';
import { ITEM_TYPES, ITEM_TYPE_LABELS, type ExternalLink, type PortfolioItem } from '../../types/cms';
import { estimateReadTime, parseBody, slugify, validateItem } from '../../lib/items';
import { normalizeStoredPath } from '../../lib/assets';
import { describeError, saveItem } from '../../lib/storage';
import SmartImage from '../public/SmartImage';
import { AssetPicker, Field, ImagePathInput, ListEditor, Notice, TextArea, TextInput, Toggle } from './ui';

interface Props {
  initial: PortfolioItem;
  isNew: boolean;
  existingIds: string[];
  knownPaths: string[];
  categories: string[];
  onClose: () => void;
  onSaved: (item: PortfolioItem) => void;
}

type PickerTarget = { kind: 'cover' } | { kind: 'gallery' } | null;

export default function ItemEditor({ initial, isNew, existingIds, knownPaths, categories, onClose, onSaved }: Props) {
  const [item, setItem] = useState<PortfolioItem>(initial);
  const [idTouched, setIdTouched] = useState(!isNew || initial.id.trim() !== ''); // keep a preset ID (e.g. duplicates) instead of regenerating it
  const [tagsText, setTagsText] = useState(initial.tags.join(', '));
  const [picker, setPicker] = useState<PickerTarget>(null);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [newPath, setNewPath] = useState('');

  const patch = (p: Partial<PortfolioItem>) => setItem((it) => ({ ...it, ...p }));

  // Auto-generate the ID from the title for new items until the user edits it.
  useEffect(() => {
    if (isNew && !idTouched) patch({ id: item.title ? slugify(item.title) : '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.title, isNew, idTouched]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !picker) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, picker]);

  const validation = useMemo(() => validateItem({ ...item, tags: tagsText }), [item, tagsText]);
  const idClash = isNew && existingIds.includes(item.id);
  const errors = [...validation.errors, ...(idClash ? [`ID "${item.id}" is already used.`] : []), ...(!item.id ? ['ID is required.'] : [])];

  const onSave = async () => {
    setShowErrors(true);
    if (errors.length) return;
    setSaving(true);
    setError('');
    try {
      const clean: PortfolioItem = {
        ...validation.item,
        id: item.id.trim(),
        createdAt: item.createdAt,
        externalLinks: (item.externalLinks ?? []).filter((l) => l.url.trim()),
      };
      const saved = await saveItem(clean, isNew);
      onSaved(saved);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setSaving(false);
    }
  };

  const addGallery = (paths: string[]) =>
    patch({ galleryImages: Array.from(new Set([...item.galleryImages, ...paths.map(normalizeStoredPath).filter(Boolean)])) });

  const moveGallery = (from: number, to: number) => {
    if (to < 0 || to >= item.galleryImages.length) return;
    const g = [...item.galleryImages];
    const [x] = g.splice(from, 1);
    g.splice(to, 0, x);
    patch({ galleryImages: g });
  };

  return (
    <div className="fixed inset-0 z-50 flex animate-fade justify-end bg-ink/40 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex h-full w-full max-w-4xl flex-col bg-paper shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-8">
          <div className="min-w-0">
            <p className="eyebrow">{isNew ? 'New entry' : 'Edit entry'}</p>
            <p className="truncate font-semibold">{item.title || 'Untitled'}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button className="btn-ghost btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button className="btn-primary btn-sm" onClick={onSave} disabled={saving}>
              {saving ? 'Saving…' : isNew ? 'Create' : 'Save'}
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6 sm:px-8">
          {error && <Notice tone="error">{error}</Notice>}
          {showErrors && errors.length > 0 && (
            <Notice tone="error">
              <ul className="list-inside list-disc space-y-0.5">
                {errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </Notice>
          )}

          {/* Status strip */}
          <div className="flex flex-wrap items-center gap-6 rounded-xl border border-line bg-surface px-4 py-3">
            <label className="flex items-center gap-3 text-sm">
              <Toggle checked={item.status === 'published'} onChange={(v) => patch({ status: v ? 'published' : 'draft' })} label="Published" />
              {item.status === 'published' ? 'Published' : 'Draft'}
            </label>
            <label className="flex items-center gap-3 text-sm">
              <Toggle checked={item.featured} onChange={(featured) => patch({ featured })} label="Featured" />
              Featured on home page
            </label>
          </div>

          <section className="grid gap-5 sm:grid-cols-2">
            <Field label="Title" className="sm:col-span-2">
              <TextInput value={item.title} onChange={(title) => patch({ title })} className="text-base font-medium" />
            </Field>
            <Field label="ID (document key)" hint={isNew ? 'Generated from the title — edit if you have your own numbering (e.g. dg-proj-014-…).' : 'IDs cannot be changed after creation.'}>
              <TextInput
                value={item.id}
                onChange={(id) => {
                  setIdTouched(true);
                  patch({ id: id.replace(/[\s/]+/g, '-') });
                }}
                disabled={!isNew}
                className="font-mono text-xs"
              />
            </Field>
            <Field label="Type">
              <select className="input" value={item.type} onChange={(e) => patch({ type: e.target.value as PortfolioItem['type'] })}>
                {ITEM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {ITEM_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Category">
              <TextInput value={item.category} onChange={(category) => patch({ category })} list="dg-categories" placeholder="Residential Architecture" />
              <datalist id="dg-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Year">
                <TextInput type="number" value={String(item.year)} onChange={(v) => patch({ year: Number.parseInt(v, 10) || 0 })} className="font-mono" />
              </Field>
              <Field label="Read time (min)">
                <div className="flex gap-1">
                  <TextInput type="number" min={1} value={String(item.readTimeMinutes)} onChange={(v) => patch({ readTimeMinutes: Math.max(1, Number.parseInt(v, 10) || 1) })} className="font-mono" />
                  <button type="button" className="btn-ghost btn-sm px-2" title="Estimate from text" onClick={() => patch({ readTimeMinutes: estimateReadTime(`${item.summary} ${item.body}`) })}>
                    ≈
                  </button>
                </div>
              </Field>
            </div>
            <Field label="Client / context" className="sm:col-span-2">
              <TextInput value={item.clientOrContext} onChange={(clientOrContext) => patch({ clientOrContext })} />
            </Field>
            <Field label="Tags" hint="Comma-separated." className="sm:col-span-2">
              <TextInput value={tagsText} onChange={setTagsText} placeholder="Residential, Extension, Structural Framing" />
            </Field>
            <Field label="Summary" className="sm:col-span-2">
              <TextArea rows={3} value={item.summary} onChange={(summary) => patch({ summary })} />
            </Field>
          </section>

          {/* Images */}
          <section className="space-y-5 border-t border-line pt-8">
            <p className="eyebrow">Images · /assets paths or URLs</p>
            <Field label="Cover image">
              <ImagePathInput value={item.coverImage} onChange={(coverImage) => patch({ coverImage })} onBrowse={() => setPicker({ kind: 'cover' })} />
            </Field>
            <Field label={`Gallery (${item.galleryImages.length})`} hint="Shown in the detail reader after the cover. Drag order with the arrows.">
              <div className="space-y-2">
                {item.galleryImages.map((p, i) => (
                  <div key={`${p}-${i}`} className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2">
                    <span className="w-5 font-mono text-[10px] text-muted">{String(i + 1).padStart(2, '0')}</span>
                    <SmartImage src={p} alt="" className="h-10 w-14 shrink-0 rounded" label="—" />
                    <input
                      className="input py-1.5 font-mono text-xs"
                      value={p}
                      onChange={(e) => patch({ galleryImages: item.galleryImages.map((x, j) => (j === i ? e.target.value : x)) })}
                    />
                    <button type="button" className="btn-ghost h-7 w-7 p-0" onClick={() => moveGallery(i, i - 1)} aria-label="Move up">
                      ↑
                    </button>
                    <button type="button" className="btn-ghost h-7 w-7 p-0" onClick={() => moveGallery(i, i + 1)} aria-label="Move down">
                      ↓
                    </button>
                    <button type="button" className="btn-ghost h-7 w-7 p-0 hover:!text-danger" onClick={() => patch({ galleryImages: item.galleryImages.filter((_, j) => j !== i) })} aria-label="Remove">
                      ✕
                    </button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    className="input font-mono text-xs"
                    placeholder="/assets/projects/…/a01-plan.jpg — press Enter to add"
                    value={newPath}
                    onChange={(e) => setNewPath(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newPath.trim()) {
                        e.preventDefault();
                        addGallery(newPath.split(/[\n;,]/));
                        setNewPath('');
                      }
                    }}
                  />
                  <button type="button" className="btn-outline btn-sm shrink-0" onClick={() => setPicker({ kind: 'gallery' })}>
                    Browse /assets
                  </button>
                </div>
              </div>
            </Field>
          </section>

          {/* Links */}
          <section className="space-y-5 border-t border-line pt-8">
            <p className="eyebrow">External links</p>
            <Field label="Primary external URL" hint="e.g. a Google Drive PDF archive link.">
              <TextInput value={item.externalUrl} onChange={(externalUrl) => patch({ externalUrl })} placeholder="https://drive.google.com/…" className="font-mono text-xs" />
            </Field>
            <Field label="Additional links">
              <ListEditor<ExternalLink>
                items={item.externalLinks ?? []}
                onChange={(externalLinks) => patch({ externalLinks })}
                create={() => ({ label: '', url: '' })}
                addLabel="Add link"
                render={(l, update) => (
                  <div className="grid gap-2 sm:grid-cols-[180px_1fr]">
                    <TextInput value={l.label} onChange={(label) => update({ label })} placeholder="Label" />
                    <TextInput value={l.url} onChange={(url) => update({ url })} placeholder="https://…" className="font-mono text-xs" />
                  </div>
                )}
              />
            </Field>
          </section>

          {/* Body */}
          <section className="space-y-3 border-t border-line pt-8">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Narrative / case-study text</p>
              <div className="flex rounded-full border border-line p-0.5 text-xs">
                {(['Write', 'Preview'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPreview(m === 'Preview')}
                    className={`rounded-full px-3 py-1 ${preview === (m === 'Preview') ? 'bg-ink text-paper' : 'text-muted'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            {preview ? (
              <div className="prose-ed min-h-[16rem] rounded-xl border border-line bg-surface p-6">
                {parseBody(item.body).map((b, i) =>
                  b.kind === 'heading' ? (
                    <h3 key={i}>{b.text}</h3>
                  ) : b.kind === 'list' ? (
                    <ul key={i}>
                      {b.items.map((x, j) => (
                        <li key={j}>{x}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={i}>{b.text}</p>
                  ),
                )}
              </div>
            ) : (
              <TextArea rows={16} value={item.body} onChange={(body) => patch({ body })} className="font-mono text-[13px]" />
            )}
            <p className="text-xs text-muted">
              Formatting: a line ending in <code className="font-mono">:</code> or starting with <code className="font-mono">## </code> becomes a numbered subheading · lines starting with{' '}
              <code className="font-mono">- </code> become bullets · blank lines separate paragraphs.
            </p>
          </section>

          {validation.warnings.length > 0 && (
            <Notice tone="warn">
              <ul className="list-inside list-disc space-y-0.5 text-xs">
                {validation.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </Notice>
          )}
        </div>
      </div>

      <AssetPicker
        open={picker !== null}
        multiple={picker?.kind === 'gallery'}
        extraPaths={knownPaths}
        onClose={() => setPicker(null)}
        onPick={(paths) => {
          if (picker?.kind === 'cover') patch({ coverImage: paths[0] });
          else addGallery(paths);
        }}
      />
    </div>
  );
}
