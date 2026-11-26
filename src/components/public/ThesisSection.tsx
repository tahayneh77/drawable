import { useSiteData } from '../../lib/siteData';
import { SmartLink } from './Navbar';
import { Accent } from './Section';

/** "The Issue" — a short, punchy thesis callout with a direct CTA. */
export default function ThesisSection() {
  const { config } = useSiteData();
  const { thesis } = config;
  if (!thesis.title) return null;

  const [term, ...rest] = thesis.callout.split(':');
  const hasTerm = rest.length > 0;

  return (
    <section id="issue" className="scroll-mt-24 border-t border-line">
      <div className="container-ed grid gap-12 py-20 sm:py-24 lg:grid-cols-12 lg:gap-16 lg:py-32">
        <div className="lg:col-span-7">
          <p className="kicker">{thesis.eyebrow}</p>
          <h2 className="display mt-4 text-balance text-[2.25rem] leading-[1.02] sm:text-5xl lg:text-[3.5rem]">
            <Accent text={thesis.title} />
          </h2>
          <p className="mt-8 max-w-2xl text-pretty font-serif text-xl leading-relaxed text-ink/80">{thesis.body}</p>
          {thesis.cta.label && (
            <SmartLink href={thesis.cta.href} className="btn-primary mt-10">
              {thesis.cta.label} <span aria-hidden>→</span>
            </SmartLink>
          )}
        </div>

        {thesis.callout && (
          <aside className="lg:col-span-5 lg:pt-14">
            <figure className="relative overflow-hidden rounded-3xl border border-line bg-surface p-8 sm:p-10">
              <span aria-hidden className="absolute -right-6 -top-10 select-none font-serif text-[10rem] leading-none text-accent/10">
                “
              </span>
              <p className="kicker">Why it matters</p>
              <blockquote className="relative mt-5 text-pretty text-2xl font-medium leading-snug tracking-tight">
                {hasTerm ? (
                  <>
                    <span className="text-accent">{term.trim()}:</span> {rest.join(':').trim()}
                  </>
                ) : (
                  thesis.callout
                )}
              </blockquote>
            </figure>
          </aside>
        )}
      </div>
    </section>
  );
}
