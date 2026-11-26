import { useEffect, useMemo, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import assetManifest from 'virtual:asset-manifest';
import SmartImage from '../public/SmartImage';

/* ------------------------------------------------------------------ */
/* Small form primitives shared by the admin screens                    */
/* ------------------------------------------------------------------ */

export function Field({ label, hint, error, children, className = '' }: { label: string; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <span className="label">{label}</span>
      {children}
      {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function TextInput({ value, onChange, className = '', ...rest }: { value: string; onChange: (v: string) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  return <input {...rest} className={`input ${className}`} value={value} onChange={(e) => onChange(e.target.value)} />;
}

export function TextArea({ value, onChange, rows = 4, className = '', ...rest }: { value: string; onChange: (v: string) => void; rows?: number } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'>) {
  return <textarea {...rest} rows={rows} className={`input resize-y leading-relaxed ${className}`} value={value} onChange={(e) => onChange(e.target.value)} />;
}

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${checked ? 'bg-ink' : 'bg-line'}`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-paper shadow transition-transform ${checked ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
    </button>
  );
}

export function Panel({ title, number, description, actions, children }: { title: string; number?: string; description?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="card overflow-hidden">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h2 className="flex items-baseline gap-3 text-base font-semibold tracking-tight">
            {number && <span className="font-mono text-xs text-accent">{number}</span>}
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {actions}
      </header>
      <div className="space-y-5 p-5 sm:p-6">{children}</div>
    </section>
  );
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'success' | 'error' | 'warn'; children: ReactNode }) {
  const tones = {
    info: 'border-line bg-ink/[0.03] text-ink',
    success: 'border-success/30 bg-success/10 text-success',
    error: 'border-danger/30 bg-danger/10 text-danger',
    warn: 'border-accent/30 bg-accent/10 text-accent',
  } as const;
  return <div className={`rounded-lg border px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>;
}

/** Editable list of rows with add / remove / reorder. */
export function ListEditor<T>({
  items,
  onChange,
  create,
  render,
  addLabel = 'Add row',
  min = 0,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
  addLabel?: string;
  min?: number;
}) {
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="flex gap-3 rounded-xl border border-line bg-paper p-3">
          <span className="w-6 shrink-0 pt-2.5 font-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
          <div className="min-w-0 flex-1">{render(item, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))), i)}</div>
          <div className="flex shrink-0 flex-col gap-1">
            <button type="button" className="btn-ghost h-7 w-7 p-0" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move up">
              ↑
            </button>
            <button type="button" className="btn-ghost h-7 w-7 p-0" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} aria-label="Move down">
              ↓
            </button>
            <button
              type="button"
              className="btn-ghost h-7 w-7 p-0 hover:!text-danger"
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              disabled={items.length <= min}
              aria-label="Remove"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
      <button type="button" className="btn-outline btn-sm" onClick={() => onChange([...items, create()])}>
        + {addLabel}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Asset picker — browse files that exist in ./assets                   */
/* ------------------------------------------------------------------ */

export function AssetPicker({
  open,
  onClose,
  onPick,
  extraPaths = [],
  multiple = false,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (paths: string[]) => void;
  extraPaths?: string[];
  multiple?: boolean;
}) {
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (open) setSelected([]);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const fromManifest = useMemo(() => new Set(assetManifest), []);
  const all = useMemo(() => Array.from(new Set([...assetManifest, ...extraPaths.filter(Boolean)])).sort(), [extraPaths]);
  const filtered = all.filter((p) => p.toLowerCase().includes(q.toLowerCase()));

  if (!open) return null;

  const choose = (p: string) => {
    if (!multiple) {
      onPick([p]);
      onClose();
      return;
    }
    setSelected((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]));
  };

  return (
    <div className="fixed inset-0 z-[60] flex animate-fade items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card flex max-h-[85vh] w-full max-w-4xl flex-col shadow-2xl">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <div className="mr-auto">
            <p className="font-semibold">Pick from /assets</p>
            <p className="text-xs text-muted">
              {assetManifest.length} files found in <code className="font-mono">assets/</code>. Add images to that folder and restart / rebuild to list them here.
            </p>
          </div>
          <input className="input w-64" placeholder="Filter paths…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
          <button className="btn-ghost btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-4 sm:grid-cols-3 md:grid-cols-4">
          {filtered.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-muted">
              No matching files. Copy exported images into <code className="font-mono">assets/projects/&lt;id&gt;/</code>, or type a path manually.
            </p>
          )}
          {filtered.map((p) => (
            <button
              key={p}
              onClick={() => choose(p)}
              className={`group overflow-hidden rounded-lg border-2 text-left transition-colors ${selected.includes(p) ? 'border-accent' : 'border-line hover:border-ink'}`}
            >
              <SmartImage src={p} alt="" className="aspect-[4/3]" label="Missing" />
              <span className="block truncate px-2 py-1.5 font-mono text-[10px] text-muted" title={p}>
                {!fromManifest.has(p) && <span className="mr-1 text-accent">●</span>}
                {p.replace('/assets/', '')}
              </span>
            </button>
          ))}
        </div>
        {multiple && (
          <div className="flex items-center justify-between border-t border-line p-4">
            <span className="text-sm text-muted">{selected.length} selected</span>
            <button
              className="btn-primary btn-sm"
              disabled={!selected.length}
              onClick={() => {
                onPick(selected);
                onClose();
              }}
            >
              Add selected
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Text input for an image path with a thumbnail and a "Browse" button. */
export function ImagePathInput({ value, onChange, onBrowse, placeholder = '/assets/projects/…/cover.jpg' }: { value: string; onChange: (v: string) => void; onBrowse: () => void; placeholder?: string }) {
  return (
    <div className="flex items-center gap-3">
      <SmartImage src={value} alt="" className="h-12 w-16 shrink-0 rounded-md border border-line" label="—" />
      <input className="input font-mono text-xs" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      <button type="button" className="btn-outline btn-sm shrink-0" onClick={onBrowse}>
        Browse
      </button>
    </div>
  );
}

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatDate(ms?: number) {
  if (!ms) return '—';
  return new Date(ms).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
