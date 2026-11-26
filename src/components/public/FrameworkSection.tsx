import { useRef, useState, type KeyboardEvent } from 'react';
import { useSiteData } from '../../lib/siteData';
import type { MapArea } from '../../types/cms';
import Section from './Section';

/* ------------------------------------------------------------------ */
/* 1 · Tappable terms                                                   */
/* ------------------------------------------------------------------ */

function TermsPanel() {
  const { config } = useSiteData();
  const { framework } = config;
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const term = framework.terms[active];
  if (!term) return null;

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const next = (active + d + framework.terms.length) % framework.terms.length;
    setActive(next);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div ref={listRef} role="tablist" aria-label={framework.termsTitle} aria-orientation="vertical" onKeyDown={onKey} className="space-y-1.5 lg:col-span-5">
        {framework.terms.map((t, i) => (
          <button
            key={`${t.name}-${i}`}
            role="tab"
            id={`term-tab-${i}`}
            aria-selected={i === active}
            aria-controls="term-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`group flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-200 ${
              i === active ? 'border-ink bg-ink text-paper shadow-sm' : 'border-line bg-paper hover:border-ink/40'
            }`}
          >
            <span className={`font-mono text-[11px] ${i === active ? 'text-paper/60' : 'text-muted'}`}>{String(i + 1).padStart(2, '0')}</span>
            <span className="flex-1">
              <span className={`block text-[11px] uppercase tracking-[0.14em] ${i === active ? 'text-paper/60' : 'text-muted'}`}>{t.name}</span>
              <span className="mt-0.5 block text-lg font-semibold tracking-tight">{t.value}</span>
            </span>
            <span aria-hidden className={`transition-transform ${i === active ? 'translate-x-0 text-accent' : '-translate-x-1 text-muted opacity-0 group-hover:opacity-100'}`}>
              →
            </span>
          </button>
        ))}
      </div>

      <div id="term-panel" role="tabpanel" aria-labelledby={`term-tab-${active}`} className="lg:col-span-7">
        <div key={active} className="flex h-full animate-fade flex-col rounded-3xl border border-line bg-paper p-8 sm:p-10">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="kicker">{term.name}</p>
              <p className="display mt-3 text-5xl sm:text-6xl">{term.value}</p>
            </div>
            <span className="font-mono text-xs text-muted">
              {String(active + 1).padStart(2, '0')} / {String(framework.terms.length).padStart(2, '0')}
            </span>
          </div>
          <p className="mt-8 max-w-xl text-pretty font-serif text-xl leading-relaxed text-ink/85">{term.description}</p>
          {term.example && (
            <p className="mt-auto border-t border-line pt-6 text-sm text-muted">
              <span className="mr-2 font-mono text-[10px] uppercase tracking-wider text-accent">Sample</span>
              {term.example}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2 · Radial coordination map                                          */
/* ------------------------------------------------------------------ */

function RadialMap({ areas }: { areas: MapArea[] }) {
  const [active, setActive] = useState(0);
  const n = areas.length;
  if (n < 3) return null;
  const size = 320;
  const c = size / 2;
  const R = 118;
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const pt = (i: number, r: number) => [c + Math.cos(angle(i)) * r, c + Math.sin(angle(i)) * r] as const;
  const scoreR = (s: number) => (Math.max(0, Math.min(5, s)) / 5) * R;
  const shape = areas.map((a, i) => pt(i, scoreR(a.score)).join(',')).join(' ');
  const area = areas[active] ?? areas[0];

  return (
    <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <svg viewBox={`-90 -14 ${size + 180} ${size + 28}`} className="mx-auto w-full max-w-[460px] overflow-visible" role="group" aria-label="Coordination map">
        {[1, 2, 3, 4, 5].map((s) => (
          <polygon
            key={s}
            points={areas.map((_, i) => pt(i, (s / 5) * R).join(',')).join(' ')}
            fill="none"
            stroke="rgb(var(--line))"
            strokeWidth={1}
          />
        ))}
        {areas.map((_, i) => {
          const [x, y] = pt(i, R);
          return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="rgb(var(--line))" strokeWidth={1} />;
        })}
        <polygon points={shape} fill="rgb(var(--accent) / 0.12)" stroke="rgb(var(--accent))" strokeWidth={1.5} strokeLinejoin="round" />
        {areas.map((a, i) => {
          const [x, y] = pt(i, scoreR(a.score));
          const [lx, ly] = pt(i, R + 22);
          const on = i === active;
          return (
            <g key={`${a.name}-${i}`}>
              <text
                x={lx}
                y={ly}
                textAnchor={Math.abs(lx - c) < 8 ? 'middle' : lx > c ? 'start' : 'end'}
                dominantBaseline="middle"
                className="font-sans"
                fontSize={10.5}
                fill={on ? 'rgb(var(--ink))' : 'rgb(var(--muted))'}
                fontWeight={on ? 600 : 400}
              >
                {a.name}
              </text>
              <circle
                cx={x}
                cy={y}
                r={on ? 8 : 6}
                fill={on ? 'rgb(var(--accent))' : 'rgb(var(--paper))'}
                stroke="rgb(var(--accent))"
                strokeWidth={2}
                className="cursor-pointer transition-all"
                tabIndex={0}
                role="button"
                aria-label={`${a.name}, ${a.score} of 5`}
                aria-pressed={on}
                onClick={() => setActive(i)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setActive(i))}
              />
            </g>
          );
        })}
      </svg>

      <div key={active} className="animate-fade">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
          Area {String(active + 1).padStart(2, '0')} of {String(n).padStart(2, '0')}
        </p>
        <p className="mt-2 text-2xl font-semibold tracking-tight">{area.name}</p>
        <p className="mt-3 text-pretty leading-relaxed text-muted">{area.description}</p>
        <div className="mt-5 flex items-center gap-1.5" aria-label={`Emphasis ${area.score} of 5`}>
          {[1, 2, 3, 4, 5].map((s) => (
            <span key={s} className={`h-1.5 w-8 rounded-full ${s <= area.score ? 'bg-accent' : 'bg-line'}`} />
          ))}
          <span className="ml-2 font-mono text-[11px] text-muted">{area.score}/5 emphasis</span>
        </div>
        <div className="mt-6 flex flex-wrap gap-1.5">
          {areas.map((a, i) => (
            <button key={`${a.name}-chip-${i}`} onClick={() => setActive(i)} className={`chip ${i === active ? 'chip-active' : ''}`}>
              {a.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3 · Phased roadmap strip                                             */
/* ------------------------------------------------------------------ */

function PhaseStrip() {
  const { config } = useSiteData();
  const phases = config.framework.phases;
  const [active, setActive] = useState(0);
  if (!phases.length) return null;
  const phase = phases[active];

  return (
    <div>
      <div className="relative">
        <div aria-hidden className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-line" />
        <div
          aria-hidden
          className="absolute left-0 top-1/2 h-px -translate-y-1/2 bg-accent transition-all duration-500"
          style={{ width: phases.length > 1 ? `${(active / (phases.length - 1)) * 100}%` : '0%' }}
        />
        <ol className="relative flex justify-between gap-2" role="tablist" aria-label={config.framework.phasesTitle}>
          {phases.map((p, i) => (
            <li key={`${p.code}-${i}`}>
              <button
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={`grid h-11 w-11 place-items-center rounded-full border font-mono text-xs transition-all sm:h-12 sm:w-12 ${
                  i === active ? 'scale-110 border-accent bg-accent text-accent-ink' : i < active ? 'border-accent bg-paper text-accent' : 'border-line bg-paper text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {p.code}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div key={active} className="mt-8 grid animate-fade gap-4 sm:grid-cols-[200px_1fr]" role="tabpanel">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
            Phase {active + 1} of {phases.length}
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight">{phase.title}</p>
        </div>
        <p className="text-pretty leading-relaxed text-muted">{phase.description}</p>
      </div>
      <div className="mt-6 flex gap-2">
        <button className="btn-outline btn-sm" disabled={active === 0} onClick={() => setActive((a) => a - 1)}>
          ← Previous
        </button>
        <button className="btn-outline btn-sm" disabled={active === phases.length - 1} onClick={() => setActive((a) => a + 1)}>
          Next →
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const VIEWS = ['terms', 'map', 'phases'] as const;
type View = (typeof VIEWS)[number];

export default function FrameworkSection() {
  const { config } = useSiteData();
  const { framework } = config;
  const [view, setView] = useState<View>('terms');

  const meta: Record<View, { title: string; intro: string; n: string }> = {
    terms: { title: framework.termsTitle, intro: framework.termsIntro, n: '01' },
    map: { title: framework.mapTitle, intro: framework.mapIntro, n: '02' },
    phases: { title: framework.phasesTitle, intro: framework.phasesIntro, n: '03' },
  };
  const available = VIEWS.filter((v) => (v === 'terms' ? framework.terms.length : v === 'map' ? framework.mapAreas.length >= 3 : framework.phases.length));
  if (!available.length) return null;
  const current = available.includes(view) ? view : available[0];

  return (
    <Section id="framework" eyebrow={framework.eyebrow} title={framework.title} intro={framework.intro} tone="surface">
      {/* View switcher */}
      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="tablist" aria-label="Framework views">
        {available.map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={current === v}
            onClick={() => setView(v)}
            className={`flex shrink-0 items-center gap-3 rounded-full border px-5 py-2.5 text-sm transition-colors ${
              current === v ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-muted hover:border-ink hover:text-ink'
            }`}
          >
            <span className="font-mono text-[10px] opacity-60">{meta[v].n}</span>
            {meta[v].title}
          </button>
        ))}
      </div>

      <div className="mt-8 rounded-[2rem] border border-line bg-paper/60 p-5 sm:p-8 lg:p-10">
        <div className="mb-8 flex flex-col justify-between gap-2 border-b border-line pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] text-accent">{meta[current].n} / 03</p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight">{meta[current].title}</h3>
          </div>
          <p className="max-w-md text-sm text-muted sm:text-right">{meta[current].intro}</p>
        </div>
        {current === 'terms' && <TermsPanel />}
        {current === 'map' && <RadialMap areas={framework.mapAreas} />}
        {current === 'phases' && <PhaseStrip />}
      </div>
    </Section>
  );
}
