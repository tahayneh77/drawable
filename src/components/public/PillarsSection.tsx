import { useSiteData } from '../../lib/siteData';

export default function PillarsSection() {
  const { config } = useSiteData();
  const { pillarsSection, pillars } = config;
  if (!pillars.length) return null;

  return (
    <section id="approach" className="scroll-mt-20 border-b border-line">
      <div className="container-ed py-20 lg:py-28">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">{pillarsSection.eyebrow}</p>
          </div>
          <div className="lg:col-span-8">
            <h2 className="display text-balance text-3xl leading-[1.05] sm:text-5xl">{pillarsSection.title}</h2>
            {pillarsSection.intro && <p className="mt-5 max-w-2xl text-pretty text-lg text-muted">{pillarsSection.intro}</p>}
          </div>
        </div>

        <ol className={`mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 ${pillars.length >= 3 ? 'lg:grid-cols-3' : ''}`}>
          {pillars.map((p, i) => (
            <li key={`${p.number}-${i}`} className="group flex flex-col bg-paper p-7 transition-colors hover:bg-surface sm:p-9">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-5xl font-normal tracking-tight text-ink transition-colors group-hover:text-accent sm:text-6xl">
                  {p.number || String(i + 1).padStart(2, '0')}
                </span>
                <span className="font-mono text-[11px] text-muted">
                  / {String(pillars.length).padStart(2, '0')}
                </span>
              </div>
              <div className="mt-12 rule pt-6">
                <h3 className="text-xl font-semibold tracking-tight">{p.title}</h3>
                <p className="mt-3 text-pretty leading-relaxed text-muted">{p.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
