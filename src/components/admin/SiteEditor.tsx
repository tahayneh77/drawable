import { useEffect, useState } from 'react';
import { describeError, fetchSiteConfig, getDataMode, saveSiteConfig } from '../../lib/storage';
import { defaultSiteConfig } from '../../data/seedData';
import { setUnsavedChanges } from '../../lib/unsavedChanges';
import type { FaqItem, FrameworkTerm, LinkItem, MapArea, MetaPair, Phase, Pillar, ServiceTier, SiteConfig, Testimonial, TypeCard } from '../../types/cms';
import { AssetPicker, Field, ImagePathInput, ListEditor, Notice, Panel, TextArea, TextInput, formatDate } from './ui';

function LinkFields({ value, onChange }: { value: LinkItem; onChange: (v: LinkItem) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <TextInput value={value.label} onChange={(label) => onChange({ ...value, label })} placeholder="Label" />
      <TextInput value={value.href} onChange={(href) => onChange({ ...value, href })} placeholder="/archive, /#contact, https://…" className="font-mono text-xs" />
    </div>
  );
}

function MetaList({ items, onChange, addLabel }: { items: MetaPair[]; onChange: (v: MetaPair[]) => void; addLabel: string }) {
  return (
    <ListEditor
      items={items}
      onChange={onChange}
      create={() => ({ label: '', value: '' })}
      addLabel={addLabel}
      render={(m, update) => (
        <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
          <TextInput value={m.label} onChange={(label) => update({ label })} placeholder="Label" />
          <TextInput value={m.value} onChange={(value) => update({ value })} placeholder="Value" />
        </div>
      )}
    />
  );
}

export default function SiteEditor() {
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [saved, setSaved] = useState<string>('');
  const [exists, setExists] = useState(true);
  const [status, setStatus] = useState<{ tone: 'success' | 'error'; msg: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    fetchSiteConfig()
      .then(({ config: c, exists: e }) => {
        setConfig(c);
        setSaved(JSON.stringify(c));
        setExists(e);
      })
      .catch((err) => setLoadError(describeError(err)));
  }, []);

  const dirty = config !== null && JSON.stringify(config) !== saved;

  // Guard in-app navigation (sidebar, sign-out) and reloads while there are unsaved edits.
  useEffect(() => {
    setUnsavedChanges(dirty);
  }, [dirty]);
  useEffect(() => () => setUnsavedChanges(false), []);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (loadError) return <Notice tone="error">Could not load site content: {loadError}</Notice>;
  if (!config) return <p className="eyebrow">Loading site content…</p>;

  const set = <K extends keyof SiteConfig>(key: K, patch: Partial<SiteConfig[K]>) =>
    setConfig((c) => (c ? { ...c, [key]: { ...(c[key] as object), ...patch } } : c));

  const onSave = async () => {
    setSaving(true);
    setStatus(null);
    try {
      const toSave = { ...config, updatedAt: Date.now() };
      await saveSiteConfig(toSave);
      setConfig(toSave);
      setSaved(JSON.stringify(toSave));
      setExists(true);
      setStatus({ tone: 'success', msg: getDataMode() === 'local' ? 'Saved to local demo data.' : 'Published to Firestore — the live site now shows these changes.' });
    } catch (err) {
      setStatus({ tone: 'error', msg: describeError(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-28">
      <header>
        <p className="eyebrow">01 · Site Content</p>
        <h1 className="display mt-2 text-3xl sm:text-4xl">Edit the website</h1>
        <p className="mt-2 text-sm text-muted">
          Every heading, paragraph and link on the public site. Last saved: {formatDate(config.updatedAt)}.
        </p>
      </header>

      {!exists && (
        <Notice tone="warn">
          No <code className="font-mono">siteConfig/main</code> document exists in Firestore yet, so the site is showing built-in defaults. Click{' '}
          <strong>Save changes</strong> to create it (or use Bulk Import → Seed sample content).
        </Notice>
      )}

      <Panel number="A" title="Brand" description="Shown in the navigation bar, footer and browser tab.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Name">
            <TextInput value={config.brand.name} onChange={(name) => set('brand', { name })} />
          </Field>
          <Field label="Monogram">
            <TextInput value={config.brand.shortName} onChange={(shortName) => set('brand', { shortName })} maxLength={3} />
          </Field>
          <Field label="Tagline">
            <TextInput value={config.brand.tagline} onChange={(tagline) => set('brand', { tagline })} />
          </Field>
        </div>
      </Panel>

      <Panel number="B" title="Navigation" description="Use /#section for home-page anchors (work, approach, about, contact), /archive for the library, or full URLs.">
        <ListEditor
          items={config.navigation}
          onChange={(navigation) => setConfig({ ...config, navigation })}
          create={() => ({ label: 'New link', href: '/' })}
          addLabel="Add navigation item"
          render={(n, update) => <LinkFields value={n} onChange={(v) => update(v)} />}
        />
      </Panel>

      <Panel number="C" title="Hero" description="The first thing visitors see.">
        <Field label="Eyebrow">
          <TextInput value={config.hero.eyebrow} onChange={(eyebrow) => set('hero', { eyebrow })} />
        </Field>
        <Field label="Headline" hint="Short and bold. Wrap words in *asterisks* to show them in the accent style — this works in every section title.">
          <TextArea rows={2} value={config.hero.headline} onChange={(headline) => set('hero', { headline })} className="text-lg font-semibold" />
        </Field>
        <Field label="Showcase item ID" hint="The project shown beside the headline. Leave empty to use the latest featured item.">
          <TextInput value={config.hero.showcaseItemId} onChange={(showcaseItemId) => set('hero', { showcaseItemId: showcaseItemId.trim() })} placeholder="dg-proj-001-oxfordshire-residence-extension" className="font-mono text-xs" />
        </Field>
        <Field label="Positioning summary">
          <TextArea rows={3} value={config.hero.summary} onChange={(summary) => set('hero', { summary })} />
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Primary CTA">
            <LinkFields value={config.hero.primaryCta} onChange={(primaryCta) => set('hero', { primaryCta })} />
          </Field>
          <Field label="Secondary CTA">
            <LinkFields value={config.hero.secondaryCta} onChange={(secondaryCta) => set('hero', { secondaryCta })} />
          </Field>
        </div>
        <Field label="Side index (label / value)">
          <MetaList items={config.hero.meta} onChange={(meta) => set('hero', { meta })} addLabel="Add index row" />
        </Field>
      </Panel>

      <Panel number="C2" title="The Issue · thesis callout">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <TextInput value={config.thesis.eyebrow} onChange={(eyebrow) => set('thesis', { eyebrow })} />
          </Field>
          <Field label="Title">
            <TextInput value={config.thesis.title} onChange={(title) => set('thesis', { title })} />
          </Field>
        </div>
        <Field label="Narrative">
          <TextArea rows={4} value={config.thesis.body} onChange={(body) => set('thesis', { body })} />
        </Field>
        <Field label="Callout" hint='Optional "Term: explanation" — the part before the colon is highlighted.'>
          <TextArea rows={2} value={config.thesis.callout} onChange={(callout) => set('thesis', { callout })} />
        </Field>
        <Field label="CTA">
          <LinkFields value={config.thesis.cta} onChange={(cta) => set('thesis', { cta })} />
        </Field>
      </Panel>

      <Panel number="C3" title="What's in your set · interactive framework" description="Three tabs: tappable terms, a clickable radial map, and a phased roadmap strip.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <TextInput value={config.framework.eyebrow} onChange={(eyebrow) => set('framework', { eyebrow })} />
          </Field>
          <Field label="Title">
            <TextInput value={config.framework.title} onChange={(title) => set('framework', { title })} />
          </Field>
        </div>
        <Field label="Intro">
          <TextArea rows={2} value={config.framework.intro} onChange={(intro) => set('framework', { intro })} />
        </Field>

        <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <Field label="Tab 1 · title">
            <TextInput value={config.framework.termsTitle} onChange={(termsTitle) => set('framework', { termsTitle })} />
          </Field>
          <Field label="Tab 1 · helper text">
            <TextInput value={config.framework.termsIntro} onChange={(termsIntro) => set('framework', { termsIntro })} />
          </Field>
        </div>
        <ListEditor<FrameworkTerm>
          items={config.framework.terms}
          onChange={(terms) => set('framework', { terms })}
          create={() => ({ name: '', value: '', description: '', example: '' })}
          addLabel="Add term"
          render={(t, update) => (
            <div className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-2">
                <TextInput value={t.name} onChange={(name) => update({ name })} placeholder="Term (e.g. Site Plan)" />
                <TextInput value={t.value} onChange={(value) => update({ value })} placeholder="Value (e.g. A-100)" />
              </div>
              <TextArea rows={2} value={t.description} onChange={(description) => update({ description })} placeholder="Explanation" />
              <TextInput value={t.example} onChange={(example) => update({ example })} placeholder="Example / metric" />
            </div>
          )}
        />

        <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <Field label="Tab 2 · title">
            <TextInput value={config.framework.mapTitle} onChange={(mapTitle) => set('framework', { mapTitle })} />
          </Field>
          <Field label="Tab 2 · helper text">
            <TextInput value={config.framework.mapIntro} onChange={(mapIntro) => set('framework', { mapIntro })} />
          </Field>
        </div>
        <ListEditor<MapArea>
          items={config.framework.mapAreas}
          onChange={(mapAreas) => set('framework', { mapAreas })}
          create={() => ({ name: '', description: '', score: 3 })}
          addLabel="Add map area (3+ needed)"
          render={(a, update) => (
            <div className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-[1fr_110px]">
                <TextInput value={a.name} onChange={(name) => update({ name })} placeholder="Area name" />
                <TextInput type="number" min={1} max={5} value={String(a.score)} onChange={(v) => update({ score: Math.max(1, Math.min(5, Number(v) || 1)) })} placeholder="1–5" />
              </div>
              <TextArea rows={2} value={a.description} onChange={(description) => update({ description })} placeholder="What this area means" />
            </div>
          )}
        />

        <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <Field label="Tab 3 · title">
            <TextInput value={config.framework.phasesTitle} onChange={(phasesTitle) => set('framework', { phasesTitle })} />
          </Field>
          <Field label="Tab 3 · helper text">
            <TextInput value={config.framework.phasesIntro} onChange={(phasesIntro) => set('framework', { phasesIntro })} />
          </Field>
        </div>
        <ListEditor<Phase>
          items={config.framework.phases}
          onChange={(phases) => set('framework', { phases })}
          create={() => ({ code: `P${config.framework.phases.length + 1}`, title: '', description: '' })}
          addLabel="Add phase"
          render={(p, update) => (
            <div className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-[90px_1fr]">
                <TextInput value={p.code} onChange={(code) => update({ code })} placeholder="P1" className="font-mono" />
                <TextInput value={p.title} onChange={(title) => update({ title })} placeholder="Phase title" />
              </div>
              <TextArea rows={2} value={p.description} onChange={(description) => update({ description })} placeholder="Description" />
            </div>
          )}
        />
      </Panel>

      <Panel number="C4" title="Meet the types · category directory" description="Link each card to /archive?tag=…, ?category=… or ?type=… and the entry count is shown automatically.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <TextInput value={config.typesSection.eyebrow} onChange={(eyebrow) => set('typesSection', { eyebrow })} />
          </Field>
          <Field label="Title">
            <TextInput value={config.typesSection.title} onChange={(title) => set('typesSection', { title })} />
          </Field>
        </div>
        <Field label="Intro">
          <TextArea rows={2} value={config.typesSection.intro} onChange={(intro) => set('typesSection', { intro })} />
        </Field>
        <ListEditor<TypeCard>
          items={config.typesSection.items}
          onChange={(items) => set('typesSection', { items })}
          create={() => ({ name: '', description: '', href: '' })}
          addLabel="Add type card"
          render={(t, update) => (
            <div className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-2">
                <TextInput value={t.name} onChange={(name) => update({ name })} placeholder="Name" />
                <TextInput value={t.href} onChange={(href) => update({ href })} placeholder="/archive?tag=Extension" className="font-mono text-xs" />
              </div>
              <TextArea rows={2} value={t.description} onChange={(description) => update({ description })} placeholder="1–2 line description" />
            </div>
          )}
        />
      </Panel>

      <Panel number="D" title="How it's built · 01 / 02 / 03 steps">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <TextInput value={config.pillarsSection.eyebrow} onChange={(eyebrow) => set('pillarsSection', { eyebrow })} />
          </Field>
          <Field label="Title">
            <TextInput value={config.pillarsSection.title} onChange={(title) => set('pillarsSection', { title })} />
          </Field>
        </div>
        <Field label="Intro">
          <TextArea rows={2} value={config.pillarsSection.intro} onChange={(intro) => set('pillarsSection', { intro })} />
        </Field>
        <ListEditor<Pillar>
          items={config.pillars}
          onChange={(pillars) => setConfig({ ...config, pillars })}
          create={() => ({ number: String(config.pillars.length + 1).padStart(2, '0'), title: '', description: '' })}
          addLabel="Add pillar"
          render={(p, update) => (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-[90px_1fr]">
                <TextInput value={p.number} onChange={(number) => update({ number })} placeholder="01" className="font-mono" />
                <TextInput value={p.title} onChange={(title) => update({ title })} placeholder="Pillar title" />
              </div>
              <TextArea rows={2} value={p.description} onChange={(description) => update({ description })} placeholder="Description" />
            </div>
          )}
        />
        <Field label="Stats under the steps">
          <MetaList items={config.process.stats} onChange={(stats) => set('process', { stats })} addLabel="Add stat" />
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Note">
            <TextInput value={config.process.note} onChange={(note) => set('process', { note })} />
          </Field>
          <Field label="CTA">
            <LinkFields value={config.process.cta} onChange={(cta) => set('process', { cta })} />
          </Field>
        </div>
      </Panel>

      <Panel number="D2" title="In their words · testimonials" description="Only add real quotes you have permission to share. With no quotes, featured project highlights are shown instead.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <TextInput value={config.testimonialsSection.eyebrow} onChange={(eyebrow) => set('testimonialsSection', { eyebrow })} />
          </Field>
          <Field label="Title">
            <TextInput value={config.testimonialsSection.title} onChange={(title) => set('testimonialsSection', { title })} />
          </Field>
        </div>
        <Field label="Intro">
          <TextArea rows={2} value={config.testimonialsSection.intro} onChange={(intro) => set('testimonialsSection', { intro })} />
        </Field>
        <ListEditor<Testimonial>
          items={config.testimonialsSection.items}
          onChange={(items) => set('testimonialsSection', { items })}
          create={() => ({ quote: '', name: '', role: '', context: '' })}
          addLabel="Add testimonial"
          render={(t, update) => (
            <div className="space-y-2">
              <TextArea rows={3} value={t.quote} onChange={(quote) => update({ quote })} placeholder="Quote" />
              <div className="grid gap-2 sm:grid-cols-3">
                <TextInput value={t.name} onChange={(name) => update({ name })} placeholder="Name" />
                <TextInput value={t.role} onChange={(role) => update({ role })} placeholder="Role (e.g. Homeowner)" />
                <TextInput value={t.context} onChange={(context) => update({ context })} placeholder="Context (e.g. Shared with permission)" />
              </div>
            </div>
          )}
        />
      </Panel>

      <Panel number="D3" title="Services · tiers & comparison" description="The comparison table is built from the “includes” lines — use identical wording to line rows up.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <TextInput value={config.services.eyebrow} onChange={(eyebrow) => set('services', { eyebrow })} />
          </Field>
          <Field label="Title">
            <TextInput value={config.services.title} onChange={(title) => set('services', { title })} />
          </Field>
        </div>
        <Field label="Intro">
          <TextArea rows={2} value={config.services.intro} onChange={(intro) => set('services', { intro })} />
        </Field>
        <ListEditor<ServiceTier>
          items={config.services.tiers}
          onChange={(tiers) => set('services', { tiers })}
          create={() => ({ name: '', tagline: '', priceNote: '', includes: [], ctaLabel: 'Get in touch', highlighted: false })}
          addLabel="Add tier"
          render={(t, update) => (
            <div className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-3">
                <TextInput value={t.name} onChange={(name) => update({ name })} placeholder="Tier name" />
                <TextInput value={t.priceNote} onChange={(priceNote) => update({ priceNote })} placeholder="Price note" />
                <TextInput value={t.ctaLabel} onChange={(ctaLabel) => update({ ctaLabel })} placeholder="Button label" />
              </div>
              <TextInput value={t.tagline} onChange={(tagline) => update({ tagline })} placeholder="Tagline" />
              <TextArea
                rows={3}
                value={t.includes.join('\n')}
                onChange={(v) => update({ includes: v.split('\n') })}
                onBlur={() => update({ includes: t.includes.map((x) => x.trim()).filter(Boolean) })}
                placeholder="Included items, one per line"
              />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={t.highlighted} onChange={(e) => update({ highlighted: e.target.checked })} /> Highlight this tier
              </label>
            </div>
          )}
        />
      </Panel>

      <Panel number="D4" title="Questions · FAQ accordion">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <TextInput value={config.faq.eyebrow} onChange={(eyebrow) => set('faq', { eyebrow })} />
          </Field>
          <Field label="Title">
            <TextInput value={config.faq.title} onChange={(title) => set('faq', { title })} />
          </Field>
        </div>
        <ListEditor<FaqItem>
          items={config.faq.items}
          onChange={(items) => set('faq', { items })}
          create={() => ({ question: '', answer: '' })}
          addLabel="Add question"
          render={(f, update) => (
            <div className="space-y-2">
              <TextInput value={f.question} onChange={(question) => update({ question })} placeholder="Question" />
              <TextArea rows={3} value={f.answer} onChange={(answer) => update({ answer })} placeholder="Answer" />
            </div>
          )}
        />
      </Panel>

      <Panel number="E" title="Featured work & archive headings" description="Featured items are chosen in the Portfolio manager (Featured + Published).">
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_120px]">
          <Field label="Featured eyebrow">
            <TextInput value={config.featuredSection.eyebrow} onChange={(eyebrow) => set('featuredSection', { eyebrow })} />
          </Field>
          <Field label="Featured title">
            <TextInput value={config.featuredSection.title} onChange={(title) => set('featuredSection', { title })} />
          </Field>
          <Field label="Max items">
            <TextInput
              type="number"
              min={1}
              max={12}
              value={String(config.featuredSection.limit)}
              onChange={(v) => set('featuredSection', { limit: Math.max(1, Math.min(12, Number(v) || 1)) })}
            />
          </Field>
        </div>
        <Field label="Featured intro">
          <TextArea rows={2} value={config.featuredSection.intro} onChange={(intro) => set('featuredSection', { intro })} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Archive eyebrow">
            <TextInput value={config.archiveSection.eyebrow} onChange={(eyebrow) => set('archiveSection', { eyebrow })} />
          </Field>
          <Field label="Archive title">
            <TextInput value={config.archiveSection.title} onChange={(title) => set('archiveSection', { title })} />
          </Field>
        </div>
        <Field label="Archive intro">
          <TextArea rows={2} value={config.archiveSection.intro} onChange={(intro) => set('archiveSection', { intro })} />
        </Field>
      </Panel>

      <Panel number="F" title="About">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <TextInput value={config.about.eyebrow} onChange={(eyebrow) => set('about', { eyebrow })} />
          </Field>
          <Field label="Title">
            <TextInput value={config.about.title} onChange={(title) => set('about', { title })} />
          </Field>
        </div>
        <Field label="Bio" hint="Separate paragraphs with a blank line.">
          <TextArea rows={7} value={config.about.bio} onChange={(bio) => set('about', { bio })} />
        </Field>
        <Field label="Portrait / studio image (optional)">
          <ImagePathInput value={config.about.portraitImage} onChange={(portraitImage) => set('about', { portraitImage })} onBrowse={() => setPickerOpen(true)} placeholder="/assets/studio/portrait.jpg" />
        </Field>
        <Field label="Location / context tags" hint="One per line.">
          <TextArea
            rows={3}
            value={config.about.locations.join('\n')}
            onChange={(v) => set('about', { locations: v.split('\n') })}
            onBlur={() => set('about', { locations: config.about.locations.map((l) => l.trim()).filter(Boolean) })}
          />
        </Field>
        <Field label="Stats">
          <MetaList items={config.about.stats} onChange={(stats) => set('about', { stats })} addLabel="Add stat" />
        </Field>
      </Panel>

      <Panel number="G" title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <TextInput value={config.contact.eyebrow} onChange={(eyebrow) => set('contact', { eyebrow })} />
          </Field>
          <Field label="Title">
            <TextInput value={config.contact.title} onChange={(title) => set('contact', { title })} />
          </Field>
        </div>
        <Field label="Intro">
          <TextArea rows={2} value={config.contact.intro} onChange={(intro) => set('contact', { intro })} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email">
            <TextInput type="email" value={config.contact.email} onChange={(email) => set('contact', { email })} />
          </Field>
          <Field label="Phone" hint="Leave empty to hide.">
            <TextInput value={config.contact.phone} onChange={(phone) => set('contact', { phone })} />
          </Field>
          <Field label="Location">
            <TextInput value={config.contact.location} onChange={(location) => set('contact', { location })} />
          </Field>
          <Field label="Availability">
            <TextInput value={config.contact.availability} onChange={(availability) => set('contact', { availability })} />
          </Field>
        </div>
        <Field label="Inquiry topics" hint="One per line — shown as choices on the contact form.">
          <TextArea
            rows={5}
            value={config.contact.topics.join('\n')}
            onChange={(v) => set('contact', { topics: v.split('\n').map((t) => t.trimStart()) })}
            onBlur={() => set('contact', { topics: config.contact.topics.map((t) => t.trim()).filter(Boolean) })}
          />
        </Field>
        <Field label="Confirmation message">
          <TextArea rows={2} value={config.contact.successMessage} onChange={(successMessage) => set('contact', { successMessage })} />
        </Field>
      </Panel>

      <Panel number="H" title="Footer">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Footer note">
            <TextInput value={config.footer.note} onChange={(note) => set('footer', { note })} />
          </Field>
          <Field label="Copyright name">
            <TextInput value={config.footer.copyright} onChange={(copyright) => set('footer', { copyright })} />
          </Field>
        </div>
      </Panel>

      <AssetPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={([p]) => set('about', { portraitImage: p })} />

      {/* Sticky save bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur lg:left-[260px]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="min-w-0 text-sm">
            {status ? (
              <span className={status.tone === 'success' ? 'text-success' : 'text-danger'}>{status.msg}</span>
            ) : dirty ? (
              <span className="text-accent">● Unsaved changes</span>
            ) : (
              <span className="text-muted">All changes saved</span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              className="btn-ghost btn-sm"
              onClick={() => {
                if (confirm('Replace the form with the built-in default content? (Nothing is saved until you click Save.)')) {
                  setConfig({ ...JSON.parse(JSON.stringify(defaultSiteConfig)), updatedAt: config.updatedAt });
                  setStatus(null);
                }
              }}
            >
              Load defaults
            </button>
            <button className="btn-outline btn-sm" disabled={!dirty || saving} onClick={() => { setConfig(JSON.parse(saved)); setStatus(null); }}>
              Discard
            </button>
            <button className="btn-primary btn-sm" disabled={(!dirty && exists) || saving} onClick={onSave}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
