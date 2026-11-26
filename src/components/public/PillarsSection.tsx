import { useSiteData } from '../../lib/siteData';
import { SmartLink } from './Navbar';
import Section from './Section';

/** "How It's Built" — numbered 01 / 02 / 03 process steps (driven by config.pillars) plus stats. */
export default function PillarsSection() {
  const { config } = useSiteData();
  const { pillarsSection, pillars, process } = config;
  if (!pillars.length) return null;

  return (
    <Section id="approach" eyebrow={pillarsSection.eyebrow} title={pillarsSection.title} intro={pillarsSection.intro}>
      <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
        <div aria-hidden className="absolute left-0 right-0 top-7 hidden h-px bg-line md:block" />
        {pillars.map((p, i) => (
          <li key={`${p.number}-${i}`} className="relative">
            <span className="relative grid h-14 w-14 place-items-center rounded-full border border-line bg-paper font-mono text-sm text-ink">
              {p.number || String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-7 text-2xl font-semibold tracking-tight">{p.title}</h3>
            <p className="mt-3 max-w-sm text-pretty leading-relaxed text-muted">{p.description}</p>
          </li>
        ))}
      </ol>

      {(process.stats.length > 0 || process.cta.label) && (
        <div className="mt-16 flex flex-col gap-8 rounded-3xl border border-line bg-surface p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          {process.stats.length > 0 && (
            <dl className="grid grid-cols-3 gap-6 sm:gap-12">
              {process.stats.map((s, i) => (
                <div key={`${s.label}-${i}`}>
                  <dd className="display text-3xl sm:text-5xl">{s.value}</dd>
                  <dt className="mt-2 text-xs uppercase tracking-[0.12em] text-muted">{s.label}</dt>
                </div>
              ))}
            </dl>
          )}
          <div className="max-w-sm lg:text-right">
            {process.note && <p className="text-sm text-muted">{process.note}</p>}
            {process.cta.label && (
              <SmartLink href={process.cta.href} className="btn-primary mt-4">
                {process.cta.label} <span aria-hidden>→</span>
              </SmartLink>
            )}
          </div>
        </div>
      )}
    </Section>
  );
}
