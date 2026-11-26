import { Fragment, type ReactNode } from 'react';

/** Renders `*phrase*` inside editable titles in the accent style (serif italic, accent colour). */
export function Accent({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <em key={i} className="font-serif font-normal italic tracking-[-0.02em] text-accent">
            {part}
          </em>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** Strips `*…*` markers for places that need plain text (alt text, titles). */
export function plain(text: string) {
  return text.replace(/\*([^*]+)\*/g, '$1');
}

interface SectionProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  intro?: ReactNode;
  children?: ReactNode;
  /** Extra content placed to the right of the heading on wide screens */
  aside?: ReactNode;
  tone?: 'paper' | 'surface';
  className?: string;
  align?: 'left' | 'center';
}

/** Consistent section shell: hairline top border, eyebrow, display title, intro. */
export default function Section({ id, eyebrow, title, intro, children, aside, tone = 'paper', className = '', align = 'left' }: SectionProps) {
  const centered = align === 'center';
  return (
    <section id={id} className={`scroll-mt-24 border-t border-line ${tone === 'surface' ? 'bg-surface' : ''} ${className}`}>
      <div className="container-ed py-20 sm:py-24 lg:py-32">
        {(eyebrow || title) && (
          <div className={`flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between ${centered ? 'items-center text-center lg:flex-col lg:items-center' : ''}`}>
            <div className={centered ? 'max-w-3xl' : 'max-w-3xl'}>
              {eyebrow && <p className="kicker">{eyebrow}</p>}
              {title && (
                <h2 className="display mt-4 text-balance text-[2.25rem] leading-[1.02] sm:text-5xl lg:text-[3.5rem]">
                  <Accent text={title} />
                </h2>
              )}
              {intro && <div className={`mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted ${centered ? 'mx-auto' : ''}`}>{intro}</div>}
            </div>
            {aside && <div className="shrink-0">{aside}</div>}
          </div>
        )}
        {children && <div className={eyebrow || title ? 'mt-14 lg:mt-16' : ''}>{children}</div>}
      </div>
    </section>
  );
}
