import { useEffect, useState } from 'react';
import { describeError, fetchSiteConfig, getDataMode, saveSiteConfig } from '../../lib/storage';
import { defaultSiteConfig } from '../../data/seedData';
import type { LinkItem, MetaPair, Pillar, SiteConfig } from '../../types/cms';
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

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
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
        <Field label="Headline" hint="Short and bold — 3 to 8 words works best.">
          <TextArea rows={2} value={config.hero.headline} onChange={(headline) => set('hero', { headline })} className="text-lg font-semibold" />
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

      <Panel number="D" title="Approach · 01 / 02 / 03 pillars">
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
