'use client';
import { publicPath } from '../lib/public-path';


import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Loader2, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { api } from '../lib/client-api';
import type { SiteContentData } from '../lib/site-content';
import { Button, Feedback, Field, Input, SectionHeading, Textarea } from './ui';

type Tab = 'hero' | 'cards' | 'categories' | 'banner' | 'brand';

const TABS: Array<{ key: Tab; label: string }> = [
  { key: 'hero', label: 'Hero & Stats' },
  { key: 'cards', label: 'Featured Hero Cards' },
  { key: 'categories', label: 'Trim Categories' },
  { key: 'banner', label: 'Banner & Contact Page' },
  { key: 'brand', label: 'Brand, Logo & Footer' },
];

export function SiteContentEditor({ initialContent }: { initialContent: SiteContentData }) {
  const [content, setContent] = useState<SiteContentData>(initialContent);
  const [tab, setTab] = useState<Tab>('hero');
  const [busy, setBusy] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function save() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const updated = await api<SiteContentData>('admin/site-content', {
        method: 'PUT',
        body: JSON.stringify({ value: content }),
      });
      setContent(updated);
      setNotice('Front website UI content saved and published.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save site content');
    } finally {
      setBusy(false);
    }
  }

  async function resetDefaults() {
    if (!window.confirm('Reset all front website text & image settings back to defaults?')) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const reset = await api<SiteContentData>('admin/site-content/reset', { method: 'POST' });
      setContent(reset);
      setNotice('Restored default front website UI content.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset site content');
    } finally {
      setBusy(false);
    }
  }

  async function uploadSiteImage(file: File | undefined, key: string, onUrl: (url: string) => void) {
    if (!file) return;
    setUploadingKey(key);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', 'site');
      const res = await fetch(publicPath('/api/upload'), { method: 'POST', body: form });
      const data = (await res.json()) as { imageUrl?: string; message?: string };
      if (!res.ok || !data.imageUrl) throw new Error(data.message || 'Image upload failed');
      onUrl(data.imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingKey(null);
    }
  }

  return (
    <div>
      <SectionHeading
        eyebrow="FRONT WEBSITE CMS / ALL TEXTS & IMAGES"
        title="Edit every front UI detail."
        description="Update hero headlines, about text, featured cards, trim categories, images, contact desk info, and footer links. Changes go live immediately."
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:border-ink"
            >
              View live site <ArrowUpRight size={14} />
            </Link>
            <button
              type="button"
              onClick={resetDefaults}
              disabled={busy}
              className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-line bg-white px-4 py-2 text-xs font-medium text-muted hover:border-ink hover:text-ink disabled:opacity-50"
            >
              <RotateCcw size={14} /> Reset defaults
            </button>
            <Button type="button" onClick={save} disabled={busy}>
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {busy ? 'Saving…' : 'Save & Publish'}
            </Button>
          </div>
        }
      />

      {notice ? <div className="mb-5"><Feedback message={notice} /></div> : null}
      {error ? <div className="mb-5"><Feedback message={error} error /></div> : null}

      <div className="mb-6 flex flex-wrap gap-2 border-b border-line pb-4">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-sm px-4 py-2.5 text-xs font-semibold transition-colors ${
              tab === item.key
                ? 'bg-charcoal text-white'
                : 'border border-line bg-white text-muted hover:border-ink hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'hero' && (
        <div className="space-y-6 rounded-sm border border-line bg-white p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Hero Eyebrow">
              <Input
                value={content.hero.eyebrow}
                onChange={(e) => setContent({ ...content, hero: { ...content.hero, eyebrow: e.target.value } })}
              />
            </Field>
            <Field label="Headline Line 1">
              <Input
                value={content.hero.titleLine1}
                onChange={(e) => setContent({ ...content, hero: { ...content.hero, titleLine1: e.target.value } })}
              />
            </Field>
            <Field label="Headline Line 2 Prefix">
              <Input
                value={content.hero.titleLine2Prefix}
                onChange={(e) => setContent({ ...content, hero: { ...content.hero, titleLine2Prefix: e.target.value } })}
              />
            </Field>
            <Field label="Headline Italic Highlight">
              <Input
                value={content.hero.titleHighlight}
                onChange={(e) => setContent({ ...content, hero: { ...content.hero, titleHighlight: e.target.value } })}
              />
            </Field>
          </div>

          <Field label="About Company Lead Paragraph">
            <Textarea
              rows={3}
              value={content.hero.leadText}
              onChange={(e) => setContent({ ...content, hero: { ...content.hero, leadText: e.target.value } })}
            />
          </Field>

          <Field label="About Company Secondary Paragraph">
            <Textarea
              rows={2}
              value={content.hero.subText}
              onChange={(e) => setContent({ ...content, hero: { ...content.hero, subText: e.target.value } })}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Primary Button Label">
              <Input
                value={content.hero.primaryCtaLabel}
                onChange={(e) => setContent({ ...content, hero: { ...content.hero, primaryCtaLabel: e.target.value } })}
              />
            </Field>
            <Field label="Primary Button Link">
              <Input
                value={content.hero.primaryCtaHref}
                onChange={(e) => setContent({ ...content, hero: { ...content.hero, primaryCtaHref: e.target.value } })}
              />
            </Field>
            <Field label="Secondary Button Label">
              <Input
                value={content.hero.secondaryCtaLabel}
                onChange={(e) => setContent({ ...content, hero: { ...content.hero, secondaryCtaLabel: e.target.value } })}
              />
            </Field>
            <Field label="Secondary Button Link">
              <Input
                value={content.hero.secondaryCtaHref}
                onChange={(e) => setContent({ ...content, hero: { ...content.hero, secondaryCtaHref: e.target.value } })}
              />
            </Field>
          </div>

          <div className="border-t border-line pt-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Hero Company Stats (CRUD)</p>
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, stats: [...content.hero.stats, { value: '100%', label: 'Quality Checked' }] },
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-sm border border-line px-3 py-1.5 text-xs font-medium hover:border-ink"
              >
                <Plus size={13} /> Add stat
              </button>
            </div>
            <div className="space-y-3">
              {content.hero.stats.map((st, idx) => (
                <div key={idx} className="grid items-center gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <Input
                    value={st.value}
                    placeholder="Value (e.g. 37+)"
                    onChange={(e) => {
                      const next = [...content.hero.stats];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setContent({ ...content, hero: { ...content.hero, stats: next } });
                    }}
                  />
                  <Input
                    value={st.label}
                    placeholder="Label (e.g. Trim Styles)"
                    onChange={(e) => {
                      const next = [...content.hero.stats];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setContent({ ...content, hero: { ...content.hero, stats: next } });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = content.hero.stats.filter((_, i) => i !== idx);
                      setContent({ ...content, hero: { ...content.hero, stats: next } });
                    }}
                    className="p-2.5 text-muted hover:text-red-700"
                    title="Remove stat"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'cards' && (
        <div className="space-y-6 rounded-sm border border-line bg-white p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Featured Panel Eyebrow">
              <Input
                value={content.hero.featuredEyebrow}
                onChange={(e) => setContent({ ...content, hero: { ...content.hero, featuredEyebrow: e.target.value } })}
              />
            </Field>
            <Field label="View All Link Label">
              <Input
                value={content.hero.featuredLinkLabel}
                onChange={(e) => setContent({ ...content, hero: { ...content.hero, featuredLinkLabel: e.target.value } })}
              />
            </Field>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Featured Product Cards ({content.hero.featuredCards.length})
            </p>
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  hero: {
                    ...content.hero,
                    featuredCards: [
                      ...content.hero.featuredCards,
                      {
                        id: `card-${Date.now()}`,
                        category: 'Buttons',
                        title: 'New Featured Trim',
                        image: '/images/products/metal-brass-quality-button.jpg',
                        href: '/products',
                      },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1.5 rounded-sm border border-line px-3 py-1.5 text-xs font-medium hover:border-ink"
            >
              <Plus size={13} /> Add featured card
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {content.hero.featuredCards.map((card, idx) => (
              <div key={card.id || idx} className="space-y-3 rounded-sm border border-line bg-canvas/40 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">Card #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setContent({
                        ...content,
                        hero: {
                          ...content.hero,
                          featuredCards: content.hero.featuredCards.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline"
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Category Label">
                    <Input
                      value={card.category}
                      onChange={(e) => {
                        const next = [...content.hero.featuredCards];
                        next[idx] = { ...next[idx], category: e.target.value };
                        setContent({ ...content, hero: { ...content.hero, featuredCards: next } });
                      }}
                    />
                  </Field>
                  <Field label="Card Title">
                    <Input
                      value={card.title}
                      onChange={(e) => {
                        const next = [...content.hero.featuredCards];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setContent({ ...content, hero: { ...content.hero, featuredCards: next } });
                      }}
                    />
                  </Field>
                </div>

                <Field label="Destination URL">
                  <Input
                    value={card.href}
                    onChange={(e) => {
                      const next = [...content.hero.featuredCards];
                      next[idx] = { ...next[idx], href: e.target.value };
                      setContent({ ...content, hero: { ...content.hero, featuredCards: next } });
                    }}
                  />
                </Field>

                <Field label="Card Image">
                  <div className="flex items-center gap-3">
                    {card.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={publicPath(card.image)} alt={card.title} className="size-12 shrink-0 rounded-sm border border-line bg-white object-contain p-1" />
                    ) : null}
                    <Input
                      value={card.image}
                      onChange={(e) => {
                        const next = [...content.hero.featuredCards];
                        next[idx] = { ...next[idx], image: e.target.value };
                        setContent({ ...content, hero: { ...content.hero, featuredCards: next } });
                      }}
                    />
                    <label className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-line bg-white px-3 text-xs font-medium hover:border-ink">
                      <Upload size={13} />
                      {uploadingKey === `card-${idx}` ? 'Uploading…' : 'Upload'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/svg+xml"
                        className="hidden"
                        onChange={(e) =>
                          uploadSiteImage(e.target.files?.[0], `card-${idx}`, (url) => {
                            const next = [...content.hero.featuredCards];
                            next[idx] = { ...next[idx], image: url };
                            setContent({ ...content, hero: { ...content.hero, featuredCards: next } });
                          })
                        }
                      />
                    </label>
                  </div>
                </Field>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="space-y-6 rounded-sm border border-line bg-white p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Section Eyebrow">
              <Input
                value={content.categoriesSection.eyebrow}
                onChange={(e) =>
                  setContent({ ...content, categoriesSection: { ...content.categoriesSection, eyebrow: e.target.value } })
                }
              />
            </Field>
            <Field label="Heading Prefix">
              <Input
                value={content.categoriesSection.titlePrefix}
                onChange={(e) =>
                  setContent({ ...content, categoriesSection: { ...content.categoriesSection, titlePrefix: e.target.value } })
                }
              />
            </Field>
            <Field label="Heading Italic Word">
              <Input
                value={content.categoriesSection.titleHighlight}
                onChange={(e) =>
                  setContent({ ...content, categoriesSection: { ...content.categoriesSection, titleHighlight: e.target.value } })
                }
              />
            </Field>
            <Field label="Heading Suffix">
              <Input
                value={content.categoriesSection.titleSuffix}
                onChange={(e) =>
                  setContent({ ...content, categoriesSection: { ...content.categoriesSection, titleSuffix: e.target.value } })
                }
              />
            </Field>
          </div>

          <Field label="Section Subtitle">
            <Textarea
              rows={2}
              value={content.categoriesSection.subtitle}
              onChange={(e) =>
                setContent({ ...content, categoriesSection: { ...content.categoriesSection, subtitle: e.target.value } })
              }
            />
          </Field>

          <div className="flex items-center justify-between border-t border-line pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Category Cards ({content.categoriesSection.items.length})
            </p>
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  categoriesSection: {
                    ...content.categoriesSection,
                    items: [
                      ...content.categoriesSection.items,
                      {
                        id: `cat-${Date.now()}`,
                        badge: 'New',
                        title: 'New Category',
                        description: 'Describe trim styles and finishes in this category.',
                        href: '/products',
                        tags: ['Export Grade', 'Custom Finish'],
                      },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1.5 rounded-sm border border-line px-3 py-1.5 text-xs font-medium hover:border-ink"
            >
              <Plus size={13} /> Add category card
            </button>
          </div>

          <div className="space-y-4">
            {content.categoriesSection.items.map((item, idx) => (
              <div key={item.id || idx} className="space-y-3 rounded-sm border border-line bg-canvas/40 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">Category #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setContent({
                        ...content,
                        categoriesSection: {
                          ...content.categoriesSection,
                          items: content.categoriesSection.items.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Badge">
                    <Input
                      value={item.badge}
                      onChange={(e) => {
                        const next = [...content.categoriesSection.items];
                        next[idx] = { ...next[idx], badge: e.target.value };
                        setContent({ ...content, categoriesSection: { ...content.categoriesSection, items: next } });
                      }}
                    />
                  </Field>
                  <Field label="Title">
                    <Input
                      value={item.title}
                      onChange={(e) => {
                        const next = [...content.categoriesSection.items];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setContent({ ...content, categoriesSection: { ...content.categoriesSection, items: next } });
                      }}
                    />
                  </Field>
                  <Field label="Link URL">
                    <Input
                      value={item.href}
                      onChange={(e) => {
                        const next = [...content.categoriesSection.items];
                        next[idx] = { ...next[idx], href: e.target.value };
                        setContent({ ...content, categoriesSection: { ...content.categoriesSection, items: next } });
                      }}
                    />
                  </Field>
                </div>
                <Field label="Description">
                  <Textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => {
                      const next = [...content.categoriesSection.items];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setContent({ ...content, categoriesSection: { ...content.categoriesSection, items: next } });
                    }}
                  />
                </Field>
                <Field label="Feature Tags (comma-separated)">
                  <Input
                    value={item.tags.join(', ')}
                    onChange={(e) => {
                      const next = [...content.categoriesSection.items];
                      next[idx] = {
                        ...next[idx],
                        tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      };
                      setContent({ ...content, categoriesSection: { ...content.categoriesSection, items: next } });
                    }}
                  />
                </Field>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'banner' && (
        <div className="space-y-6 rounded-sm border border-line bg-white p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Bespoke Manufacturing Banner</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Banner Eyebrow">
              <Input
                value={content.bespokeBanner.eyebrow}
                onChange={(e) => setContent({ ...content, bespokeBanner: { ...content.bespokeBanner, eyebrow: e.target.value } })}
              />
            </Field>
            <Field label="Banner Title">
              <Input
                value={content.bespokeBanner.title}
                onChange={(e) => setContent({ ...content, bespokeBanner: { ...content.bespokeBanner, title: e.target.value } })}
              />
            </Field>
            <Field label="CTA Button Label">
              <Input
                value={content.bespokeBanner.ctaLabel}
                onChange={(e) => setContent({ ...content, bespokeBanner: { ...content.bespokeBanner, ctaLabel: e.target.value } })}
              />
            </Field>
            <Field label="CTA Button Link">
              <Input
                value={content.bespokeBanner.ctaHref}
                onChange={(e) => setContent({ ...content, bespokeBanner: { ...content.bespokeBanner, ctaHref: e.target.value } })}
              />
            </Field>
          </div>
          <Field label="Banner Description">
            <Textarea
              rows={2}
              value={content.bespokeBanner.description}
              onChange={(e) => setContent({ ...content, bespokeBanner: { ...content.bespokeBanner, description: e.target.value } })}
            />
          </Field>

          <div className="border-t border-line pt-6">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted">Contact Us &amp; Sample Kit Page</p>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Contact Eyebrow">
                <Input
                  value={content.contactPage.eyebrow}
                  onChange={(e) => setContent({ ...content, contactPage: { ...content.contactPage, eyebrow: e.target.value } })}
                />
              </Field>
              <Field label="Heading Prefix">
                <Input
                  value={content.contactPage.titlePrefix}
                  onChange={(e) => setContent({ ...content, contactPage: { ...content.contactPage, titlePrefix: e.target.value } })}
                />
              </Field>
              <Field label="Heading Italic Highlight">
                <Input
                  value={content.contactPage.titleHighlight}
                  onChange={(e) => setContent({ ...content, contactPage: { ...content.contactPage, titleHighlight: e.target.value } })}
                />
              </Field>
              <Field label="Heading Suffix">
                <Input
                  value={content.contactPage.titleSuffix}
                  onChange={(e) => setContent({ ...content, contactPage: { ...content.contactPage, titleSuffix: e.target.value } })}
                />
              </Field>
              <Field label="Direct Desk Email">
                <Input
                  value={content.contactPage.email}
                  onChange={(e) => setContent({ ...content, contactPage: { ...content.contactPage, email: e.target.value } })}
                />
              </Field>
              <Field label="Sample Turnaround">
                <Input
                  value={content.contactPage.turnaround}
                  onChange={(e) => setContent({ ...content, contactPage: { ...content.contactPage, turnaround: e.target.value } })}
                />
              </Field>
              <Field label="Compliance Label">
                <Input
                  value={content.contactPage.compliance}
                  onChange={(e) => setContent({ ...content, contactPage: { ...content.contactPage, compliance: e.target.value } })}
                />
              </Field>
              <Field label="Supply Coverage">
                <Input
                  value={content.contactPage.coverage}
                  onChange={(e) => setContent({ ...content, contactPage: { ...content.contactPage, coverage: e.target.value } })}
                />
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Contact Page Subtitle">
                <Textarea
                  rows={2}
                  value={content.contactPage.subtitle}
                  onChange={(e) => setContent({ ...content, contactPage: { ...content.contactPage, subtitle: e.target.value } })}
                />
              </Field>
            </div>
          </div>
        </div>
      )}

      {tab === 'brand' && (
        <div className="space-y-6 rounded-sm border border-line bg-white p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Brand Name">
              <Input
                value={content.brand.name}
                onChange={(e) => setContent({ ...content, brand: { ...content.brand, name: e.target.value } })}
              />
            </Field>
            <Field label="Brand Tagline">
              <Input
                value={content.brand.tagline}
                onChange={(e) => setContent({ ...content, brand: { ...content.brand, tagline: e.target.value } })}
              />
            </Field>
          </div>

          <Field label="Custom Brand Logo (optional — leave empty to use default SVG logo)">
            <div className="flex items-center gap-3">
              {content.brand.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={publicPath(content.brand.logoUrl)} alt="Brand logo" className="h-12 w-auto rounded-sm border border-line bg-canvas p-1" />
              ) : null}
              <Input
                value={content.brand.logoUrl}
                placeholder="/images/site/logo.png"
                onChange={(e) => setContent({ ...content, brand: { ...content.brand, logoUrl: e.target.value } })}
              />
              <label className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-line bg-white px-3 text-xs font-medium hover:border-ink">
                <Upload size={13} />
                {uploadingKey === 'brand-logo' ? 'Uploading…' : 'Upload'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={(e) =>
                    uploadSiteImage(e.target.files?.[0], 'brand-logo', (url) =>
                      setContent({ ...content, brand: { ...content.brand, logoUrl: url } }),
                    )
                  }
                />
              </label>
            </div>
          </Field>

          <Field label="Footer Copyright / Tagline">
            <Input
              value={content.footer.copyrightText}
              onChange={(e) => setContent({ ...content, footer: { ...content.footer, copyrightText: e.target.value } })}
            />
          </Field>

          <div className="border-t border-line pt-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Footer Links (CRUD)</p>
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    footer: { ...content.footer, links: [...content.footer.links, { label: 'New Link', href: '/products' }] },
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-sm border border-line px-3 py-1.5 text-xs font-medium hover:border-ink"
              >
                <Plus size={13} /> Add footer link
              </button>
            </div>
            <div className="space-y-3">
              {content.footer.links.map((lk, idx) => (
                <div key={idx} className="grid items-center gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <Input
                    value={lk.label}
                    placeholder="Link label"
                    onChange={(e) => {
                      const next = [...content.footer.links];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setContent({ ...content, footer: { ...content.footer, links: next } });
                    }}
                  />
                  <Input
                    value={lk.href}
                    placeholder="/contact"
                    onChange={(e) => {
                      const next = [...content.footer.links];
                      next[idx] = { ...next[idx], href: e.target.value };
                      setContent({ ...content, footer: { ...content.footer, links: next } });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = content.footer.links.filter((_, i) => i !== idx);
                      setContent({ ...content, footer: { ...content.footer, links: next } });
                    }}
                    className="p-2.5 text-muted hover:text-red-700"
                    title="Remove link"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
