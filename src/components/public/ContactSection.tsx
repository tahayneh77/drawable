import { useState, type FormEvent } from 'react';
import { useSiteData } from '../../lib/siteData';
import { submitInquiry } from '../../lib/storage';
import type { InquiryInput } from '../../types/cms';
import { Accent } from './Section';

type Errors = Partial<Record<keyof InquiryInput, string>>;

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function validateInquiry(v: InquiryInput): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name.';
  else if (v.name.trim().length > 120) e.name = 'Name is too long.';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  if (!v.topic) e.topic = 'Choose a topic.';
  if (v.message.trim().length < 20) e.message = 'Tell us a little more (at least 20 characters).';
  else if (v.message.trim().length > 5000) e.message = 'Please keep your message under 5,000 characters.';
  return e;
}

const empty: InquiryInput = { name: '', email: '', topic: '', message: '' };

export default function ContactSection() {
  const { config } = useSiteData();
  const { contact } = config;
  const [values, setValues] = useState<InquiryInput>(empty);
  const [touched, setTouched] = useState<Partial<Record<keyof InquiryInput, boolean>>>({});
  const [honeypot, setHoneypot] = useState('');
  const [state, setState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [reference, setReference] = useState('');

  const errors = validateInquiry(values);
  const show = (k: keyof InquiryInput) => touched[k] && errors[k];

  const set = (k: keyof InquiryInput) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const blur = (k: keyof InquiryInput) => () => setTouched((t) => ({ ...t, [k]: true }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, topic: true, message: true });
    if (Object.keys(errors).length) return;
    if (honeypot) {
      setState('success');
      return;
    }
    setState('submitting');
    setErrorMsg('');
    try {
      const id = await submitInquiry(values);
      setReference(id.slice(-6).toUpperCase());
      setState('success');
      setValues(empty);
      setTouched({});
    } catch (err) {
      console.error(err);
      setErrorMsg(
        (err as { code?: string })?.code === 'permission-denied'
          ? 'Your message could not be accepted. Please check the fields and try again.'
          : 'We could not send your message right now. Please try again, or email us directly.',
      );
      setState('error');
    }
  };

  const fieldClass = (k: keyof InquiryInput) => `input ${show(k) ? 'input-error' : ''}`;

  return (
    <section id="contact" className="scroll-mt-24 border-t border-line">
      <div className="container-ed py-20 sm:py-24 lg:py-32">
      <div className="grid gap-10 overflow-hidden rounded-[2rem] border border-line bg-surface p-5 sm:p-8 lg:grid-cols-12 lg:gap-14 lg:p-14">
        <div className="lg:col-span-5">
          <p className="kicker">{contact.eyebrow}</p>
          <h2 className="display mt-4 text-balance text-[2.25rem] leading-[1.02] sm:text-5xl lg:text-[3.5rem]">
            <Accent text={contact.title} />
          </h2>
          <p className="mt-5 max-w-md text-pretty text-lg text-muted">{contact.intro}</p>

          <dl className="mt-10 divide-y divide-line border-y border-line text-sm">
            {contact.email && (
              <div className="grid grid-cols-[96px_1fr] gap-4 py-4">
                <dt className="eyebrow pt-0.5">Email</dt>
                <dd>
                  <a className="underline decoration-line underline-offset-4 hover:decoration-ink" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                </dd>
              </div>
            )}
            {contact.phone && (
              <div className="grid grid-cols-[96px_1fr] gap-4 py-4">
                <dt className="eyebrow pt-0.5">Phone</dt>
                <dd>
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>{contact.phone}</a>
                </dd>
              </div>
            )}
            {contact.location && (
              <div className="grid grid-cols-[96px_1fr] gap-4 py-4">
                <dt className="eyebrow pt-0.5">Location</dt>
                <dd>{contact.location}</dd>
              </div>
            )}
            {contact.availability && (
              <div className="grid grid-cols-[96px_1fr] gap-4 py-4">
                <dt className="eyebrow pt-0.5">Status</dt>
                <dd className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-success" aria-hidden />
                  {contact.availability}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="lg:col-span-7">
          {state === 'success' ? (
            <div className="flex h-full animate-fade-up rounded-3xl border border-line bg-paper flex-col justify-center p-8 sm:p-12" role="status">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-success/15 text-success" aria-hidden>
                ✓
              </span>
              <h3 className="display mt-6 text-3xl">Message received.</h3>
              <p className="mt-3 max-w-md text-pretty text-muted">{contact.successMessage}</p>
              {reference && <p className="mt-6 font-mono text-xs uppercase tracking-wider text-muted">Reference · {reference}</p>}
              <button className="btn-outline mt-8 self-start" onClick={() => setState('idle')}>
                Send another message
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="space-y-6 rounded-3xl border border-line bg-paper p-6 sm:p-10">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="c-name">
                    01 · Name
                  </label>
                  <input id="c-name" className={fieldClass('name')} value={values.name} onChange={set('name')} onBlur={blur('name')} autoComplete="name" aria-invalid={!!show('name')} />
                  {show('name') && <p className="mt-1.5 text-xs text-danger">{errors.name}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="c-email">
                    02 · Email
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    className={fieldClass('email')}
                    value={values.email}
                    onChange={set('email')}
                    onBlur={blur('email')}
                    autoComplete="email"
                    aria-invalid={!!show('email')}
                  />
                  {show('email') && <p className="mt-1.5 text-xs text-danger">{errors.email}</p>}
                </div>
              </div>

              <div>
                <span className="label">03 · Inquiry topic</span>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Inquiry topic">
                  {contact.topics.map((t) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={values.topic === t}
                      key={t}
                      onClick={() => {
                        setValues((v) => ({ ...v, topic: t }));
                        setTouched((x) => ({ ...x, topic: true }));
                      }}
                      className={`chip py-1.5 text-sm ${values.topic === t ? 'chip-active' : ''}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                {show('topic') && <p className="mt-1.5 text-xs text-danger">{errors.topic}</p>}
              </div>

              <div>
                <label className="label" htmlFor="c-message">
                  04 · Message
                </label>
                <textarea
                  id="c-message"
                  rows={6}
                  className={`${fieldClass('message')} resize-y`}
                  value={values.message}
                  onChange={set('message')}
                  onBlur={blur('message')}
                  placeholder="Site address, scope, timeline, and any drawings you already have…"
                  aria-invalid={!!show('message')}
                />
                <div className="mt-1.5 flex justify-between text-xs">
                  <span className="text-danger">{show('message') ? errors.message : ''}</span>
                  <span className="font-mono text-muted">{values.message.trim().length} / 5000</span>
                </div>
              </div>

              {/* Honeypot — hidden from people, tempting for bots */}
              <div className="hidden" aria-hidden>
                <label>
                  Leave empty
                  <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                </label>
              </div>

              {state === 'error' && (
                <p className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                <p className="text-xs text-muted">We only use your details to reply to this inquiry.</p>
                <button type="submit" className="btn-accent px-6 py-3" disabled={state === 'submitting'}>
                  {state === 'submitting' ? 'Sending…' : 'Send inquiry'}
                  <span aria-hidden>→</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      </div>
    </section>
  );
}
