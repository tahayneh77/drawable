import { useEffect, useMemo, useState } from 'react';
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABELS, type Inquiry, type InquiryStatus } from '../../types/cms';
import { deleteInquiry, describeError, fetchInquiries, setInquiryStatus } from '../../lib/storage';
import { Notice, formatDate } from './ui';

type Filter = InquiryStatus | 'all';

const STATUS_STYLE: Record<InquiryStatus, string> = {
  new: '!bg-accent/15 !text-accent',
  reviewed: '!bg-success/15 !text-success',
  archived: '',
};

export default function InquiryInbox({ onChanged }: { onChanged?: () => void }) {
  const [list, setList] = useState<Inquiry[] | null>(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('new');
  const [q, setQ] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = () =>
    fetchInquiries()
      .then((l) => {
        setList(l);
        setError('');
      })
      .catch((e) => setError(describeError(e)));

  useEffect(() => {
    void load();
  }, []);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: 0, new: 0, reviewed: 0, archived: 0 };
    for (const i of list ?? []) {
      c.all++;
      c[i.status]++;
    }
    return c;
  }, [list]);

  const visible = useMemo(
    () =>
      (list ?? []).filter(
        (i) => (filter === 'all' || i.status === filter) && (!q || `${i.name} ${i.email} ${i.topic} ${i.message}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [list, filter, q],
  );

  const selected = list?.find((i) => i.id === selectedId) ?? null;

  const changeStatus = async (inq: Inquiry, status: InquiryStatus) => {
    setList((l) => l?.map((i) => (i.id === inq.id ? { ...i, status } : i)) ?? null);
    try {
      await setInquiryStatus(inq.id, status);
      onChanged?.();
    } catch (e) {
      setList((l) => l?.map((i) => (i.id === inq.id ? inq : i)) ?? null);
      setError(describeError(e));
    }
  };

  const remove = async (inq: Inquiry) => {
    if (!confirm(`Permanently delete the message from ${inq.name}? This cannot be undone. (Tip: “Archive” keeps it out of the way instead.)`)) return;
    try {
      await deleteInquiry(inq.id);
      setList((l) => l?.filter((i) => i.id !== inq.id) ?? null);
      setSelectedId(null);
      onChanged?.();
    } catch (e) {
      setError(describeError(e));
    }
  };

  const open = (inq: Inquiry) => {
    setSelectedId(inq.id);
    if (inq.status === 'new') void changeStatus(inq, 'reviewed');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">04 · Inquiry Inbox</p>
          <h1 className="display mt-2 text-3xl sm:text-4xl">Messages</h1>
          <p className="mt-2 text-sm text-muted">Submissions from the website contact form. Opening a new message marks it as reviewed.</p>
        </div>
        <button className="btn-outline btn-sm" onClick={() => void load()}>
          Refresh
        </button>
      </header>

      {error && <Notice tone="error">{error}</Notice>}

      <div className="flex flex-wrap items-center gap-2">
        {(['new', 'reviewed', 'archived', 'all'] as Filter[]).map((f) => (
          <button key={f} className={`chip ${filter === f ? 'chip-active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : INQUIRY_STATUS_LABELS[f]} <span className="font-mono opacity-60">{counts[f]}</span>
          </button>
        ))}
        <input className="input ml-auto w-full sm:w-64" placeholder="Search messages…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ul className="card max-h-[70vh] divide-y divide-line overflow-y-auto">
          {list === null && <li className="p-6 text-center text-sm text-muted">Loading…</li>}
          {list !== null && visible.length === 0 && <li className="p-10 text-center text-sm text-muted">No messages here.</li>}
          {visible.map((inq) => (
            <li key={inq.id}>
              <button
                onClick={() => open(inq)}
                className={`block w-full px-4 py-3.5 text-left transition-colors hover:bg-ink/[0.03] ${selectedId === inq.id ? 'bg-ink/[0.05]' : ''}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`truncate text-sm ${inq.status === 'new' ? 'font-semibold' : ''}`}>
                    {inq.status === 'new' && <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />}
                    {inq.name}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-muted">{formatDate(inq.createdAt)}</span>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {inq.topic} · {inq.message}
                </p>
              </button>
            </li>
          ))}
        </ul>

        <div className="card min-h-[320px] p-6">
          {!selected ? (
            <div className="grid h-full place-items-center text-sm text-muted">Select a message to read it.</div>
          ) : (
            <article className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="eyebrow">{selected.topic}</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">{selected.name}</h2>
                  <a href={`mailto:${selected.email}`} className="text-sm text-muted underline underline-offset-4 hover:text-ink">
                    {selected.email}
                  </a>
                  <p className="mt-1 font-mono text-[11px] text-muted">{formatDate(selected.createdAt)}</p>
                </div>
                <span className={`tag ${STATUS_STYLE[selected.status]}`}>{INQUIRY_STATUS_LABELS[selected.status]}</span>
              </div>
              <p className="whitespace-pre-wrap rounded-xl border border-line bg-paper p-5 font-serif text-lg leading-relaxed">{selected.message}</p>
              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
                <a
                  className="btn-primary btn-sm"
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.topic} — Drawable Group`)}`}
                >
                  Reply by email
                </a>
                {INQUIRY_STATUSES.map((s) => (
                  <button key={s} className={`chip ${selected.status === s ? 'chip-active' : ''}`} onClick={() => void changeStatus(selected, s)}>
                    Mark {INQUIRY_STATUS_LABELS[s].toLowerCase()}
                  </button>
                ))}
                <button className="btn-ghost btn-sm ml-auto hover:!text-danger" onClick={() => void remove(selected)}>
                  Delete
                </button>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
