import { useEffect, useMemo, useState, type ChangeEvent, type DragEvent } from 'react';
import { ITEM_TYPE_LABELS, type PortfolioItem } from '../../types/cms';
import { itemsToCsv, parseImportText, slugify, validateItem, type ImportFormat } from '../../lib/items';
import { bulkUpsertItems, describeError, fetchAllItems, getDataMode, seedSampleContent } from '../../lib/storage';
import { importTemplateItem, seedItems } from '../../data/seedData';
import { Notice, Panel, downloadFile } from './ui';

interface Row {
  index: number;
  item: PortfolioItem;
  errors: string[];
  warnings: string[];
  exists: boolean;
  duplicateInFile: boolean;
}

export default function BulkImporter({ onChanged }: { onChanged?: () => void }) {
  const [text, setText] = useState('');
  const [format, setFormat] = useState<ImportFormat | 'auto'>('auto');
  const [fileName, setFileName] = useState('');
  const [existingIds, setExistingIds] = useState<Set<string>>(new Set());
  const [onExisting, setOnExisting] = useState<'overwrite' | 'skip'>('overwrite');
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<[number, number] | null>(null);
  const [result, setResult] = useState<{ tone: 'success' | 'error'; msg: string } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [seedBusy, setSeedBusy] = useState(false);

  const refreshExisting = () =>
    fetchAllItems()
      .then((list) => setExistingIds(new Set(list.map((i) => i.id))))
      .catch(() => setExistingIds(new Set()));

  useEffect(() => {
    void refreshExisting();
  }, []);

  const parsed = useMemo(() => parseImportText(text, format), [text, format]);

  const rows: Row[] = useMemo(() => {
    const seen = new Map<string, number>();
    return parsed.rows.map((raw, index) => {
      const v = validateItem(raw);
      const id = v.item.id || slugify(v.item.title);
      const item = { ...v.item, id };
      const count = (seen.get(id) ?? 0) + 1;
      seen.set(id, count);
      return { index, item, errors: v.errors, warnings: v.warnings, exists: existingIds.has(id), duplicateInFile: count > 1 };
    });
  }, [parsed.rows, existingIds]);

  const valid = rows.filter((r) => r.errors.length === 0 && !r.duplicateInFile);
  const invalid = rows.length - valid.length;
  const willUpdate = valid.filter((r) => r.exists).length;
  const willCreate = valid.length - willUpdate;
  const toImport = onExisting === 'skip' ? willCreate : valid.length;

  const readFile = (file: File) => {
    setResult(null);
    setFileName(file.name);
    if (/\.csv$/i.test(file.name)) setFormat('csv');
    else if (/\.json$/i.test(file.name)) setFormat('json');
    else setFormat('auto');
    file.text().then(setText).catch((e) => setResult({ tone: 'error', msg: `Could not read file: ${(e as Error).message}` }));
  };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) readFile(f);
    e.target.value = '';
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) readFile(f);
  };

  const runImport = async () => {
    if (!valid.length) return;
    const msg = `${onExisting === 'skip' ? `Create ${willCreate} new entries (skip ${willUpdate} existing)` : `Create ${willCreate} and overwrite ${willUpdate} existing entries`} in ${
      getDataMode() === 'local' ? 'local demo data' : 'Firestore'
    }?`;
    if (!confirm(msg)) return;
    setRunning(true);
    setResult(null);
    setProgress([0, toImport]);
    try {
      const res = await bulkUpsertItems(
        valid.map((r) => r.item),
        { skipExisting: onExisting === 'skip', onProgress: (d, t) => setProgress([d, t]) },
      );
      setResult({ tone: 'success', msg: `Imported ${res.written} entr${res.written === 1 ? 'y' : 'ies'}${res.skipped ? `, skipped ${res.skipped} existing` : ''}${invalid ? `, ignored ${invalid} invalid row(s)` : ''}.` });
      await refreshExisting();
      onChanged?.();
    } catch (e) {
      setResult({ tone: 'error', msg: describeError(e) });
    } finally {
      setRunning(false);
      setProgress(null);
    }
  };

  const exportAll = async (kind: 'json' | 'csv') => {
    try {
      const list = await fetchAllItems();
      const stamp = new Date().toISOString().slice(0, 10);
      if (kind === 'json') downloadFile(`drawable-archive-${stamp}.json`, JSON.stringify(list.map(({ createdAt: _c, updatedAt: _u, ...rest }) => rest), null, 2), 'application/json');
      else downloadFile(`drawable-archive-${stamp}.csv`, itemsToCsv(list), 'text/csv');
    } catch (e) {
      setResult({ tone: 'error', msg: describeError(e) });
    }
  };

  const seed = async () => {
    if (!confirm(`Write the default site content (only if none exists) and ${seedItems.length} sample entries (skipping IDs that already exist)?`)) return;
    setSeedBusy(true);
    try {
      const r = await seedSampleContent({ overwriteConfig: false, skipExistingItems: true });
      setResult({ tone: 'success', msg: `Seeded ${r.written} sample entries (${r.skipped} already existed).` });
      await refreshExisting();
      onChanged?.();
    } catch (e) {
      setResult({ tone: 'error', msg: describeError(e) });
    } finally {
      setSeedBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">03 · Bulk Import</p>
        <h1 className="display mt-2 text-3xl sm:text-4xl">Import many entries at once</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Paste or upload a <strong>.json</strong> array or a <strong>.csv</strong> file. Rows are validated and previewed before anything is written. Matching IDs update existing entries.
        </p>
      </header>

      {result && <Notice tone={result.tone}>{result.msg}</Notice>}

      <Panel
        number="A"
        title="Source data"
        actions={
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost btn-sm" onClick={() => downloadFile('drawable-import-template.json', JSON.stringify([importTemplateItem], null, 2), 'application/json')}>
              JSON template
            </button>
            <button className="btn-ghost btn-sm" onClick={() => downloadFile('drawable-import-template.csv', itemsToCsv([importTemplateItem]), 'text/csv')}>
              CSV template
            </button>
          </div>
        }
      >
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${dragOver ? 'border-accent bg-accent/5' : 'border-line'}`}
        >
          <p className="text-sm">
            Drop a <code className="font-mono">.json</code> or <code className="font-mono">.csv</code> file here, or{' '}
            <label className="cursor-pointer underline underline-offset-4 hover:text-accent">
              browse
              <input type="file" accept=".json,.csv,application/json,text/csv" className="sr-only" onChange={onFile} />
            </label>
          </p>
          {fileName && <p className="font-mono text-xs text-muted">Loaded: {fileName}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="label mb-0">Format</span>
          {(['auto', 'json', 'csv'] as const).map((f) => (
            <button key={f} className={`chip uppercase ${format === f ? 'chip-active' : ''}`} onClick={() => setFormat(f)}>
              {f}
            </button>
          ))}
          <span className="font-mono text-xs text-muted">detected: {parsed.format}</span>
          {text && (
            <button
              className="ml-auto text-xs text-muted underline underline-offset-4 hover:text-ink"
              onClick={() => {
                setText('');
                setFileName('');
                setResult(null);
              }}
            >
              Clear
            </button>
          )}
        </div>

        <textarea
          className="input min-h-[220px] font-mono text-xs leading-relaxed"
          placeholder={'[\n  { "id": "dg-proj-014-…", "title": "…", "type": "project", "category": "…", "year": 2026, "status": "published", … }\n]\n\n— or CSV —\n\nid,title,type,category,tags,year,status,coverImage,galleryImages,summary,body'}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setFileName('');
            setResult(null);
          }}
          spellCheck={false}
        />
        <details className="text-xs text-muted">
          <summary className="cursor-pointer select-none hover:text-ink">Field reference</summary>
          <div className="mt-3 space-y-1.5 leading-relaxed">
            <p>
              <strong>Required:</strong> title, type (project · article · case-study). <strong>Recommended:</strong> id, category, year, status (published · draft), summary, coverImage.
            </p>
            <p>
              <strong>Lists in CSV:</strong> tags and galleryImages separated by <code className="font-mono">;</code> or <code className="font-mono">|</code>. externalLinks as{' '}
              <code className="font-mono">Label | https://url ; Label 2 | https://url2</code>.
            </p>
            <p>
              <strong>Images:</strong> <code className="font-mono">/assets/projects/&lt;id&gt;/file.jpg</code> or full URLs. Paths like <code className="font-mono">assets/…</code> or{' '}
              <code className="font-mono">projects/…</code> are normalised automatically.
            </p>
            <p>
              <strong>featured:</strong> true / false / yes / no / 1 / 0. Missing status imports as draft.
            </p>
          </div>
        </details>
      </Panel>

      {text.trim() && (
        <Panel
          number="B"
          title="Preview & validate"
          description={parsed.error ? undefined : `${rows.length} row(s) · ${valid.length} valid · ${invalid} with errors · ${willCreate} new · ${willUpdate} existing`}
        >
          {parsed.error && <Notice tone={parsed.rows.length ? 'warn' : 'error'}>{parsed.error}</Notice>}
          {rows.length > 0 && (
            <div className="max-h-[460px] overflow-auto rounded-xl border border-line">
              <table className="w-full min-w-[720px] text-xs">
                <thead className="sticky top-0 bg-surface">
                  <tr className="border-b border-line text-left">
                    {['#', 'Status', 'ID / Title', 'Type', 'Year', 'Publish', 'Notes'].map((h) => (
                      <th key={h} className="px-3 py-2 font-mono text-[10px] font-normal uppercase tracking-wider text-muted">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const bad = r.errors.length > 0 || r.duplicateInFile;
                    return (
                      <tr key={r.index} className={`border-b border-line align-top last:border-0 ${bad ? 'bg-danger/5' : ''}`}>
                        <td className="px-3 py-2 font-mono text-muted">{r.index + 1}</td>
                        <td className="px-3 py-2">
                          {bad ? (
                            <span className="tag !bg-danger/15 !text-danger">Error</span>
                          ) : r.exists ? (
                            <span className="tag !bg-accent/15 !text-accent">{onExisting === 'skip' ? 'Skip' : 'Update'}</span>
                          ) : (
                            <span className="tag !bg-success/15 !text-success">New</span>
                          )}
                        </td>
                        <td className="max-w-[300px] px-3 py-2">
                          <p className="truncate font-medium">{r.item.title}</p>
                          <p className="truncate font-mono text-[10px] text-muted">{r.item.id}</p>
                        </td>
                        <td className="px-3 py-2">{ITEM_TYPE_LABELS[r.item.type]}</td>
                        <td className="px-3 py-2 font-mono">{r.item.year}</td>
                        <td className="px-3 py-2">
                          {r.item.status}
                          {r.item.featured ? ' · ★' : ''}
                        </td>
                        <td className="px-3 py-2">
                          {[...r.errors, ...(r.duplicateInFile ? ['Duplicate ID in this file.'] : [])].map((e) => (
                            <p key={e} className="text-danger">
                              {e}
                            </p>
                          ))}
                          {r.warnings.map((w) => (
                            <p key={w} className="text-muted">
                              {w}
                            </p>
                          ))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm">
              <span className="label mb-0">Existing IDs</span>
              <button className={`chip ${onExisting === 'overwrite' ? 'chip-active' : ''}`} onClick={() => setOnExisting('overwrite')}>
                Overwrite
              </button>
              <button className={`chip ${onExisting === 'skip' ? 'chip-active' : ''}`} onClick={() => setOnExisting('skip')}>
                Skip
              </button>
            </div>
            <div className="flex items-center gap-3">
              {progress && (
                <span className="font-mono text-xs text-muted">
                  {progress[0]} / {progress[1]}
                </span>
              )}
              <button className="btn-primary" onClick={runImport} disabled={running || toImport === 0}>
                {running ? 'Importing…' : `Import ${toImport} entr${toImport === 1 ? 'y' : 'ies'}`}
              </button>
            </div>
          </div>
          {invalid > 0 && <p className="text-xs text-muted">Rows with errors are skipped. Fix them in your source and paste again to include them.</p>}
        </Panel>
      )}

      <Panel number="C" title="Backup & sample data">
        <div className="flex flex-wrap gap-2">
          <button className="btn-outline btn-sm" onClick={() => void exportAll('json')}>
            Export all as JSON
          </button>
          <button className="btn-outline btn-sm" onClick={() => void exportAll('csv')}>
            Export all as CSV
          </button>
          <button className="btn-outline btn-sm" onClick={seed} disabled={seedBusy}>
            {seedBusy ? 'Seeding…' : `Seed sample content (${seedItems.length} entries)`}
          </button>
        </div>
        <p className="text-xs text-muted">
          Seeding is a one-click way to initialise a fresh Firestore database with the default site copy and the sample archive (including dg-proj-001). Existing IDs are never overwritten.
        </p>
      </Panel>
    </div>
  );
}
