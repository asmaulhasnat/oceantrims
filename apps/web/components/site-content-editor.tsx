'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { publicPath } from '../lib/public-path';
import { ArrowUpRight, BookOpen, Building2, ChevronRight, Loader2, Mail, Package, Plus, RotateCcw, Save, Search, Trash2, Truck, Upload, BadgeCheck } from 'lucide-react';
import { api } from '../lib/client-api';
import type { SiteContentData } from '../lib/site-content';
import { Button, Feedback, Field, Input, SectionHeading, Select, Textarea } from './ui';

type Tab = 'home' | 'about' | 'catalogue' | 'contact' | 'navigation';
const TABS: Array<{ key: Tab; label: string; description: string }> = [
  { key: 'home', label: 'Home page', description: 'Headline and entry cards' },
  { key: 'about', label: 'About page', description: 'Story, details and process' },
  { key: 'catalogue', label: 'Catalogue', description: 'Products and categories' },
  { key: 'contact', label: 'Contact page', description: 'Contact details and form options' },
  { key: 'navigation', label: 'Site navigation', description: 'Brand, header and footer' },
];

const HOME_ICONS = [
  { value: 'about', label: 'About / building' },
  { value: 'catalogue', label: 'Catalogue / book' },
  { value: 'contact', label: 'Contact / mail' },
  { value: 'package', label: 'Products / package' },
];
const ABOUT_ICONS = [
  { value: 'search', label: 'Search' },
  { value: 'check', label: 'Quality check' },
  { value: 'package', label: 'Package' },
  { value: 'truck', label: 'Delivery' },
];

function makeId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function Panel({ title, description, action, children }: { title: string; description?: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          {description && <p className="mt-1.5 max-w-2xl text-xs leading-5 text-muted">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function StringListEditor({
  title,
  values,
  onChange,
  placeholder,
  addLabel,
}: {
  title: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  addLabel: string;
}) {
  return (
    <Panel
      title={`${title} (${values.length})`}
      action={<Button type="button" variant="secondary" className="min-h-9 px-3 text-[11px]" onClick={() => onChange([...values, ''])}><Plus size={13} />{addLabel}</Button>}
    >
      {values.length ? <div className="space-y-2.5">
        {values.map((value, index) => (
          <div key={`${title}-${index}`} className="flex items-center gap-2">
            <span className="w-6 shrink-0 text-[10px] font-semibold text-muted/60">{String(index + 1).padStart(2, '0')}</span>
            <Input value={value} placeholder={placeholder} onChange={event => { const next = [...values]; next[index] = event.target.value; onChange(next); }} />
            <button type="button" aria-label={`Remove ${title.toLowerCase()} item ${index + 1}`} onClick={() => onChange(values.filter((_, i) => i !== index))} className="rounded-lg p-2.5 text-muted transition hover:bg-rose-50 hover:text-rose-700"><Trash2 size={15} /></button>
          </div>
        ))}
      </div> : <p className="text-xs text-muted">No items yet. Add one to display it on the public page.</p>}
    </Panel>
  );
}

export function SiteContentEditor({ initialContent }: { initialContent: SiteContentData }) {
  const [content, setContent] = useState<SiteContentData>(initialContent);
  const [tab, setTab] = useState<Tab>('home');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function save() {
    setBusy(true); setError(''); setNotice('');
    try {
      const updated = await api<SiteContentData>('admin/site-content', { method: 'PUT', body: JSON.stringify({ value: content }) });
      setContent(updated);
      setNotice('Site content saved and published.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save site content');
    } finally { setBusy(false); }
  }

  async function resetDefaults() {
    if (!window.confirm('Reset all public page text, links, and images to their defaults?')) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const reset = await api<SiteContentData>('admin/site-content/reset', { method: 'POST' });
      setContent(reset); setNotice('Restored the default website content.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset site content');
    } finally { setBusy(false); }
  }

  async function uploadLogo(file?: File) {
    if (!file) return;
    setUploading(true); setError('');
    try {
      const form = new FormData(); form.append('file', file); form.append('folder', 'site');
      const response = await fetch(publicPath('/api/upload'), { method: 'POST', body: form });
      const data = await response.json() as { imageUrl?: string; message?: string };
      if (!response.ok || !data.imageUrl) throw new Error(data.message || 'Logo upload failed');
      setContent(current => ({ ...current, brand: { ...current.brand, logoUrl: data.imageUrl! } }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Logo upload failed');
    } finally { setUploading(false); }
  }

  function updateHomeCard(index: number, patch: Partial<SiteContentData['homePage']['cards'][number]>) {
    const cards = [...content.homePage.cards]; cards[index] = { ...cards[index], ...patch };
    setContent({ ...content, homePage: { ...content.homePage, cards } });
  }
  function updateAboutDetail(index: number, patch: Partial<SiteContentData['aboutPage']['details'][number]>) {
    const details = [...content.aboutPage.details]; details[index] = { ...details[index], ...patch };
    setContent({ ...content, aboutPage: { ...content.aboutPage, details } });
  }
  function updateAboutStep(index: number, patch: Partial<SiteContentData['aboutPage']['steps'][number]>) {
    const steps = [...content.aboutPage.steps]; steps[index] = { ...steps[index], ...patch };
    setContent({ ...content, aboutPage: { ...content.aboutPage, steps } });
  }
  function updateHeaderLink(index: number, patch: Partial<SiteContentData['header']['links'][number]>) {
    const links = [...content.header.links]; links[index] = { ...links[index], ...patch };
    setContent({ ...content, header: { ...content.header, links } });
  }
  function updateFooterLink(index: number, patch: Partial<SiteContentData['footer']['links'][number]>) {
    const links = [...content.footer.links]; links[index] = { ...links[index], ...patch };
    setContent({ ...content, footer: { ...content.footer, links } });
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="WEBSITE CONTENT / ADMIN"
        title="Manage public pages."
        description="Edit page copy, home cards, About sections, contact options, navigation, and brand details. Product catalogue content is managed in the Product Library."
        action={<div className="flex flex-wrap items-center gap-2">
          <Link href="/" target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-xs font-medium text-ink transition hover:border-[#0E6BA8] hover:text-[#0E6BA8]">Preview site <ArrowUpRight size={14} /></Link>
          <Button type="button" variant="secondary" className="min-h-10 px-3.5" onClick={resetDefaults} disabled={busy}><RotateCcw size={14} />Reset</Button>
          <Button type="button" onClick={save} disabled={busy}>{busy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}{busy ? 'Saving…' : 'Save changes'}</Button>
        </div>}
      />

      {notice && <Feedback message={notice} />}
      {error && <Feedback message={error} error />}

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5" role="tablist" aria-label="Website content sections">
        {TABS.map(item => (
          <button key={item.key} role="tab" aria-selected={tab === item.key} type="button" onClick={() => setTab(item.key)} className={`rounded-xl border p-3.5 text-left transition ${tab === item.key ? 'border-[#0E6BA8] bg-[#EAF4FB] shadow-sm' : 'border-line bg-white hover:border-slate-300 hover:bg-slate-50'}`}>
            <span className={`block text-xs font-semibold ${tab === item.key ? 'text-[#0E6BA8]' : 'text-ink'}`}>{item.label}</span>
            <span className="mt-1 block text-[10px] text-muted">{item.description}</span>
          </button>
        ))}
      </div>

      {tab === 'home' && <div className="space-y-5">
        <Panel title="Homepage headline" description="These text fields control the large headline and introduction on the home page.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow"><Input value={content.hero.eyebrow} onChange={event => setContent({ ...content, hero: { ...content.hero, eyebrow: event.target.value } })} /></Field>
            <Field label="Headline · first line"><Input value={content.hero.titleLine1} onChange={event => setContent({ ...content, hero: { ...content.hero, titleLine1: event.target.value } })} /></Field>
            <Field label="Headline · second line"><Input value={content.hero.titleLine2Prefix} onChange={event => setContent({ ...content, hero: { ...content.hero, titleLine2Prefix: event.target.value } })} /></Field>
            <Field label="Headline · accent text"><Input value={content.hero.titleHighlight} onChange={event => setContent({ ...content, hero: { ...content.hero, titleHighlight: event.target.value } })} /></Field>
            <div className="sm:col-span-2"><Field label="Introduction"><Textarea rows={3} value={content.hero.leadText} onChange={event => setContent({ ...content, hero: { ...content.hero, leadText: event.target.value } })} /></Field></div>
          </div>
        </Panel>

        <Panel title={`Home page cards (${content.homePage.cards.length})`} description="Add, edit, or remove the cards that link visitors to your key pages." action={<Button type="button" variant="secondary" className="min-h-9 px-3 text-[11px]" onClick={() => setContent({ ...content, homePage: { ...content.homePage, cards: [...content.homePage.cards, { id: makeId('home-card'), title: 'New card', description: 'Short description', href: '/productscategory', icon: 'package' }] } })}><Plus size={13} />Add card</Button>}>
          {content.homePage.cards.length ? <div className="space-y-4">
            {content.homePage.cards.map((card, index) => <div key={card.id} className="rounded-xl border border-line bg-[#FAF9F7] p-4">
              <div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-semibold uppercase tracking-wider text-muted">Card {String(index + 1).padStart(2, '0')}</span><button type="button" onClick={() => setContent({ ...content, homePage: { ...content.homePage, cards: content.homePage.cards.filter((_, i) => i !== index) } })} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-medium text-rose-700 transition hover:bg-rose-50"><Trash2 size={13} />Remove</button></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Card title"><Input value={card.title} onChange={event => updateHomeCard(index, { title: event.target.value })} /></Field>
                <Field label="Card description"><Input value={card.description} onChange={event => updateHomeCard(index, { description: event.target.value })} /></Field>
                <Field label="Destination path"><Input value={card.href} placeholder="/about" onChange={event => updateHomeCard(index, { href: event.target.value })} /></Field>
                <Field label="Icon"><Select value={card.icon} onChange={event => updateHomeCard(index, { icon: event.target.value })}>{HOME_ICONS.map(icon => <option key={icon.value} value={icon.value}>{icon.label}</option>)}</Select></Field>
              </div>
              <div className="mt-3 flex items-center gap-2 text-[10px] text-muted"><span className="font-medium">Preview icon:</span>{card.icon === 'about' ? <Building2 size={15} className="text-[#0E6BA8]" /> : card.icon === 'catalogue' ? <BookOpen size={15} className="text-[#0E6BA8]" /> : card.icon === 'contact' ? <Mail size={15} className="text-[#0E6BA8]" /> : <Package size={15} className="text-[#0E6BA8]" />}</div>
            </div>)}
            {!content.homePage.cards.length && <p className="rounded-xl border border-dashed border-line p-5 text-xs text-muted">No home cards. Add a card to give visitors a page shortcut.</p>}
          </div> : null}
        </Panel>
      </div>}

      {tab === 'about' && <div className="space-y-5">
        <Panel title="Page introduction" description="Edit the About page title and its introduction.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow"><Input value={content.aboutPage.eyebrow} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, eyebrow: event.target.value } })} /></Field>
            <Field label="Page title"><Input value={content.aboutPage.title} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, title: event.target.value } })} /></Field>
            <div className="sm:col-span-2"><Field label="Subtitle"><Textarea rows={2} value={content.aboutPage.subtitle} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, subtitle: event.target.value } })} /></Field></div>
          </div>
        </Panel>

        <Panel title="Who we are" description="The company story displayed beside the About page facts.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Section eyebrow"><Input value={content.aboutPage.storyEyebrow} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, storyEyebrow: event.target.value } })} /></Field>
            <Field label="Section heading"><Input value={content.aboutPage.storyTitle} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, storyTitle: event.target.value } })} /></Field>
            <div className="sm:col-span-2"><Field label="Company story"><Textarea rows={4} value={content.aboutPage.storyDescription} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, storyDescription: event.target.value } })} /></Field></div>
          </div>
        </Panel>

        <Panel title={`About page details (${content.aboutPage.details.length})`} action={<Button type="button" variant="secondary" className="min-h-9 px-3 text-[11px]" onClick={() => setContent({ ...content, aboutPage: { ...content.aboutPage, details: [...content.aboutPage.details, { id: makeId('detail'), label: 'New detail', value: '' }] } })}><Plus size={13} />Add detail</Button>}>
          <div className="space-y-3">
            {content.aboutPage.details.map((detail, index) => <div key={detail.id} className="grid items-end gap-3 rounded-xl border border-line bg-[#FAF9F7] p-3 sm:grid-cols-[1fr_1fr_auto]">
              <Field label="Label"><Input value={detail.label} onChange={event => updateAboutDetail(index, { label: event.target.value })} /></Field>
              <Field label="Value"><Input value={detail.value} onChange={event => updateAboutDetail(index, { value: event.target.value })} /></Field>
              <button type="button" aria-label={`Remove detail ${index + 1}`} onClick={() => setContent({ ...content, aboutPage: { ...content.aboutPage, details: content.aboutPage.details.filter((_, i) => i !== index) } })} className="mb-1 rounded-lg p-2.5 text-muted transition hover:bg-rose-50 hover:text-rose-700"><Trash2 size={15} /></button>
            </div>)}
            {!content.aboutPage.details.length && <p className="text-xs text-muted">No details. Add one to show company facts on the About page.</p>}
          </div>
        </Panel>

        <Panel title="How we work section">
          <div className="mb-5 grid gap-4 sm:grid-cols-2">
            <Field label="Section eyebrow"><Input value={content.aboutPage.processEyebrow} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, processEyebrow: event.target.value } })} /></Field>
            <Field label="Section heading"><Input value={content.aboutPage.processTitle} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, processTitle: event.target.value } })} /></Field>
            <div className="sm:col-span-2"><Field label="Section introduction"><Textarea rows={2} value={content.aboutPage.processDescription} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, processDescription: event.target.value } })} /></Field></div>
          </div>
          <div className="mb-3 flex items-center justify-between border-t border-line pt-4"><h3 className="text-xs font-semibold text-ink">Process steps ({content.aboutPage.steps.length})</h3><Button type="button" variant="secondary" className="min-h-9 px-3 text-[11px]" onClick={() => setContent({ ...content, aboutPage: { ...content.aboutPage, steps: [...content.aboutPage.steps, { id: makeId('step'), title: 'New step', description: '', icon: 'search' }] } })}><Plus size={13} />Add step</Button></div>
          <div className="space-y-3">
            {content.aboutPage.steps.map((step, index) => <div key={step.id} className="grid gap-3 rounded-xl border border-line bg-[#FAF9F7] p-3 sm:grid-cols-2">
              <Field label="Step title"><Input value={step.title} onChange={event => updateAboutStep(index, { title: event.target.value })} /></Field>
              <Field label="Icon"><Select value={step.icon} onChange={event => updateAboutStep(index, { icon: event.target.value })}>{ABOUT_ICONS.map(icon => <option key={icon.value} value={icon.value}>{icon.label}</option>)}</Select></Field>
              <div className="sm:col-span-2"><Field label="Step description"><Textarea rows={2} value={step.description} onChange={event => updateAboutStep(index, { description: event.target.value })} /></Field></div>
              <button type="button" onClick={() => setContent({ ...content, aboutPage: { ...content.aboutPage, steps: content.aboutPage.steps.filter((_, i) => i !== index) } })} className="inline-flex items-center gap-1.5 justify-self-start rounded-lg px-2.5 py-1.5 text-[10px] font-medium text-rose-700 transition hover:bg-rose-50"><Trash2 size={13} />Remove step</button>
            </div>)}
            {!content.aboutPage.steps.length && <p className="text-xs text-muted">No steps yet. Add a process step for the About page.</p>}
          </div>
        </Panel>

        <Panel title="Quote callout">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Heading"><Input value={content.aboutPage.ctaTitle} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, ctaTitle: event.target.value } })} /></Field>
            <Field label="Button label"><Input value={content.aboutPage.ctaLabel} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, ctaLabel: event.target.value } })} /></Field>
            <Field label="Button destination"><Input value={content.aboutPage.ctaHref} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, ctaHref: event.target.value } })} /></Field>
            <Field label="Description"><Textarea rows={2} value={content.aboutPage.ctaDescription} onChange={event => setContent({ ...content, aboutPage: { ...content.aboutPage, ctaDescription: event.target.value } })} /></Field>
          </div>
        </Panel>
      </div>}

      {tab === 'catalogue' && <div className="space-y-5">
        <Panel title="Product catalogue content" description="Product cards, image galleries, product codes, and categories are managed from the Product Library. A category appears on the public catalogue when products use it.">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-[#FAF9F7] p-4"><Package size={18} className="text-[#0E6BA8]" /><h3 className="mt-3 text-sm font-semibold text-ink">Products</h3><p className="mt-1 text-xs leading-5 text-muted">Create, edit, publish, or remove products and manage up to five images for each item.</p><Link href="/admin/products" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#0E6BA8] hover:underline">Open Product Library <ChevronRight size={14} /></Link></div>
            <div className="rounded-xl border border-slate-200 bg-[#FAF9F7] p-4"><BookOpen size={18} className="text-[#0E6BA8]" /><h3 className="mt-3 text-sm font-semibold text-ink">Categories and accessory kinds</h3><p className="mt-1 text-xs leading-5 text-muted">Edit category names from product records, or manage product kinds, prefixes, and suggested types in the Product Library.</p><Link href="/admin/products" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#0E6BA8] hover:underline">Manage catalogue <ChevronRight size={14} /></Link></div>
          </div>
        </Panel>
        <Panel title="Catalogue behavior" description="The search field, category filters, and product specification preview are generated automatically from the published product records. Update a product in the library to change these views." />
      </div>}

      {tab === 'contact' && <div className="space-y-5">
        <Panel title="Contact page introduction">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow"><Input value={content.contactPage.eyebrow} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, eyebrow: event.target.value } })} /></Field>
            <Field label="Title prefix"><Input value={content.contactPage.titlePrefix} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, titlePrefix: event.target.value } })} /></Field>
            <Field label="Title accent"><Input value={content.contactPage.titleHighlight} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, titleHighlight: event.target.value } })} /></Field>
            <Field label="Title suffix"><Input value={content.contactPage.titleSuffix} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, titleSuffix: event.target.value } })} /></Field>
            <div className="sm:col-span-2"><Field label="Introduction"><Textarea rows={3} value={content.contactPage.subtitle} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, subtitle: event.target.value } })} /></Field></div>
          </div>
        </Panel>
        <Panel title="Contact desk information">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Desk eyebrow"><Input value={content.contactPage.deskEyebrow} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, deskEyebrow: event.target.value } })} /></Field>
            <Field label="Desk title"><Input value={content.contactPage.deskTitle} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, deskTitle: event.target.value } })} /></Field>
            <Field label="Email"><Input type="email" value={content.contactPage.email} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, email: event.target.value } })} /></Field>
            <Field label="Sample turnaround"><Input value={content.contactPage.turnaround} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, turnaround: event.target.value } })} /></Field>
            <Field label="Compliance"><Input value={content.contactPage.compliance} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, compliance: event.target.value } })} /></Field>
            <Field label="Supply coverage"><Input value={content.contactPage.coverage} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, coverage: event.target.value } })} /></Field>
            <Field label="Catalogue callout eyebrow"><Input value={content.contactPage.browseEyebrow} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, browseEyebrow: event.target.value } })} /></Field>
            <Field label="Catalogue button label"><Input value={content.contactPage.browseCtaLabel} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, browseCtaLabel: event.target.value } })} /></Field>
            <div className="sm:col-span-2"><Field label="Catalogue callout description"><Textarea rows={2} value={content.contactPage.browseText} onChange={event => setContent({ ...content, contactPage: { ...content.contactPage, browseText: event.target.value } })} /></Field></div>
          </div>
        </Panel>
        <StringListEditor title="Inquiry type options" values={content.contactPage.inquiryTypes} onChange={inquiryTypes => setContent({ ...content, contactPage: { ...content.contactPage, inquiryTypes } })} placeholder="e.g. Bulk order enquiry" addLabel="Add inquiry type" />
        <StringListEditor title="Product interest options" values={content.contactPage.interestCategories} onChange={interestCategories => setContent({ ...content, contactPage: { ...content.contactPage, interestCategories } })} placeholder="e.g. Woven labels" addLabel="Add interest" />
      </div>}

      {tab === 'navigation' && <div className="space-y-5">
        <Panel title="Brand identity" description="This logo and name are used in the public site header.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Brand name"><Input value={content.brand.name} onChange={event => setContent({ ...content, brand: { ...content.brand, name: event.target.value } })} /></Field>
            <Field label="Tagline"><Input value={content.brand.tagline} onChange={event => setContent({ ...content, brand: { ...content.brand, tagline: event.target.value } })} /></Field>
            <div className="sm:col-span-2"><Field label="Logo image path">
              <div className="flex flex-wrap items-center gap-3">
                {content.brand.logoUrl && <img src={publicPath(content.brand.logoUrl)} alt="Current brand logo" className="h-14 w-auto rounded-lg border border-line bg-white p-1.5" />}
                <Input value={content.brand.logoUrl} placeholder="/images/site/oceantrims-logo.png" onChange={event => setContent({ ...content, brand: { ...content.brand, logoUrl: event.target.value } })} />
                <label className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-xs font-medium text-ink transition hover:border-[#0E6BA8] hover:text-[#0E6BA8]"><Upload size={14} />{uploading ? 'Uploading…' : 'Upload logo'}<input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" className="hidden" disabled={uploading || busy} onChange={event => { void uploadLogo(event.target.files?.[0]); event.currentTarget.value = ''; }} /></label>
              </div>
            </Field></div>
          </div>
        </Panel>
        <Panel title={`Header links (${content.header.links.length})`} description="Manage the public navigation links beside the logo." action={<Button type="button" variant="secondary" className="min-h-9 px-3 text-[11px]" onClick={() => setContent({ ...content, header: { ...content.header, links: [...content.header.links, { id: makeId('nav'), label: 'New link', href: '/' }] } })}><Plus size={13} />Add link</Button>}>
          <div className="space-y-3">
            {content.header.links.map((link, index) => <div key={link.id} className="grid items-end gap-3 rounded-xl border border-line bg-[#FAF9F7] p-3 sm:grid-cols-[1fr_1.5fr_auto]">
              <Field label="Link label"><Input value={link.label} onChange={event => updateHeaderLink(index, { label: event.target.value })} /></Field>
              <Field label="Destination path"><Input value={link.href} placeholder="/contact" onChange={event => updateHeaderLink(index, { href: event.target.value })} /></Field>
              <button type="button" aria-label={`Remove navigation link ${index + 1}`} onClick={() => setContent({ ...content, header: { ...content.header, links: content.header.links.filter((_, i) => i !== index) } })} className="mb-1 rounded-lg p-2.5 text-muted transition hover:bg-rose-50 hover:text-rose-700"><Trash2 size={15} /></button>
            </div>)}
            {!content.header.links.length && <p className="text-xs text-muted">No navigation links. The brand and staff portal remain available.</p>}
          </div>
        </Panel>
        <Panel title={`Footer links (${content.footer.links.length})`} description="Manage the right-aligned footer links." action={<Button type="button" variant="secondary" className="min-h-9 px-3 text-[11px]" onClick={() => setContent({ ...content, footer: { ...content.footer, links: [...content.footer.links, { label: 'New link', href: '/' }] } })}><Plus size={13} />Add link</Button>}>
          <div className="space-y-3">
            {content.footer.links.map((link, index) => <div key={`${link.href}-${index}`} className="grid items-end gap-3 rounded-xl border border-line bg-[#FAF9F7] p-3 sm:grid-cols-[1fr_1.5fr_auto]">
              <Field label="Link label"><Input value={link.label} onChange={event => updateFooterLink(index, { label: event.target.value })} /></Field>
              <Field label="Destination path"><Input value={link.href} placeholder="/productscategory" onChange={event => updateFooterLink(index, { href: event.target.value })} /></Field>
              <button type="button" aria-label={`Remove footer link ${index + 1}`} onClick={() => setContent({ ...content, footer: { ...content.footer, links: content.footer.links.filter((_, i) => i !== index) } })} className="mb-1 rounded-lg p-2.5 text-muted transition hover:bg-rose-50 hover:text-rose-700"><Trash2 size={15} /></button>
            </div>)}
            {!content.footer.links.length && <p className="text-xs text-muted">No footer links.</p>}
          </div>
        </Panel>
      </div>}

      <div className="sticky bottom-3 z-20 flex justify-end">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-lg shadow-slate-900/10 backdrop-blur">
          {notice && <span className="hidden px-2 text-[10px] text-emerald-700 sm:inline">{notice}</span>}
          <Button type="button" onClick={save} disabled={busy}>{busy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}{busy ? 'Saving…' : 'Save changes'}</Button>
        </div>
      </div>
    </div>
  );
}
