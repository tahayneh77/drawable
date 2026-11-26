import { useId, useState } from 'react';
import { useSiteData } from '../../lib/siteData';
import { Accent } from './Section';

/** "Questions" — accessible accordion. */
export default function FaqSection() {
  const { config } = useSiteData();
  const { faq } = config;
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();
  const items = faq.items.filter((f) => f.question.trim());
  if (!items.length) return null;

  return (
    <section id="faq" className="scroll-mt-24 border-t border-line">
      <div className="container-ed grid gap-12 py-20 sm:py-24 lg:grid-cols-12 lg:py-32">
        <div className="lg:col-span-4">
          <p className="kicker">{faq.eyebrow}</p>
          <h2 className="display mt-4 text-balance text-[2.25rem] leading-[1.02] sm:text-5xl">
            <Accent text={faq.title} />
          </h2>
        </div>
        <div className="border-t border-line lg:col-span-8">
          {items.map((f, i) => {
            const isOpen = open === i;
            const panelId = `${baseId}-panel-${i}`;
            const btnId = `${baseId}-btn-${i}`;
            return (
              <div key={`${f.question}-${i}`} className="border-b border-line">
                <h3>
                  <button
                    id={btnId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center gap-5 py-6 text-left"
                  >
                    <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1 text-lg font-medium tracking-tight transition-colors group-hover:text-accent sm:text-xl">{f.question}</span>
                    <span
                      aria-hidden
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                        isOpen ? 'rotate-45 border-ink bg-ink text-paper' : 'border-line text-muted'
                      }`}
                    >
                      +
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-7 pl-10 text-pretty leading-relaxed text-muted">{f.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
