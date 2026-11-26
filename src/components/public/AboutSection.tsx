import { useSiteData } from '../../lib/siteData';
import { Accent, plain } from './Section';
import SmartImage from './SmartImage';

/** "About" — long-form origin story with location / context tags. */
export default function AboutSection() {
  const { config } = useSiteData();
  const { about } = config;
  const paragraphs = about.bio.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const [lead, ...rest] = paragraphs;

  return (
    <section id="about" className="scroll-mt-24 border-t border-line">
      <div className="container-ed grid gap-14 py-20 sm:py-24 lg:grid-cols-12 lg:py-32">
        <div className="lg:col-span-5">
          <p className="kicker">{about.eyebrow}</p>
          <h2 className="display mt-4 text-balance text-[2.25rem] leading-[1.02] sm:text-5xl lg:text-[3.5rem]">
            <Accent text={about.title} />
          </h2>
          {about.locations.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Locations">
              {about.locations.map((l) => (
                <li key={l} className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-sm text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                  {l}
                </li>
              ))}
            </ul>
          )}
          {about.portraitImage && (
            <SmartImage src={about.portraitImage} alt={plain(config.brand.name)} className="mt-10 aspect-[4/5] max-w-sm rounded-3xl border border-line" />
          )}
        </div>

        <div className="lg:col-span-7 lg:pt-12">
          {lead && <p className="text-pretty text-2xl font-medium leading-snug tracking-tight sm:text-[1.75rem]">{lead}</p>}
          <div className="mt-8 max-w-2xl space-y-5 font-serif text-xl leading-relaxed text-ink/80">
            {rest.map((p, i) => (
              <p key={i} className="text-pretty">
                {p}
              </p>
            ))}
          </div>
          {about.stats.length > 0 && (
            <dl className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-3">
              {about.stats.map((s, i) => (
                <div key={`${s.label}-${i}`} className="bg-paper p-6">
                  <dd className="display text-3xl">{s.value}</dd>
                  <dt className="mt-2 text-xs uppercase tracking-[0.12em] text-muted">{s.label}</dt>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
