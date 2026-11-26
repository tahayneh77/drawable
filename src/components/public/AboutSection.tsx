import { useSiteData } from '../../lib/siteData';
import SmartImage from './SmartImage';

export default function AboutSection() {
  const { config } = useSiteData();
  const { about } = config;
  const paragraphs = about.bio.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <section id="about" className="scroll-mt-20 border-b border-line">
      <div className="container-ed grid gap-12 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-4">
          <p className="eyebrow">{about.eyebrow}</p>
          {about.portraitImage && (
            <SmartImage src={about.portraitImage} alt={config.brand.name} className="mt-8 aspect-[4/5] max-w-sm rounded-xl border border-line" />
          )}
        </div>
        <div className="lg:col-span-8">
          <h2 className="display text-balance text-3xl leading-[1.05] sm:text-5xl">{about.title}</h2>
          <div className="mt-8 max-w-2xl space-y-5 font-serif text-xl leading-relaxed text-ink/85">
            {paragraphs.map((p, i) => (
              <p key={i} className="text-pretty">
                {p}
              </p>
            ))}
          </div>
          {about.stats.length > 0 && (
            <dl className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
              {about.stats.map((s, i) => (
                <div key={`${s.label}-${i}`} className="bg-paper p-6">
                  <dt className="eyebrow">{s.label}</dt>
                  <dd className="mt-3 text-3xl font-semibold tracking-tight">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
