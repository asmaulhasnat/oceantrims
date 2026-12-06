'use client';
import { publicPath } from '../lib/public-path';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Plus, Search, Pencil, ArrowUpRight, Package, Trash2, X, Printer, Upload, Layers } from 'lucide-react';
import type { AccessoryKind, Product, ProductKind } from '../lib/types';
import { productKinds as defaultProductKinds } from '../lib/product-kinds';
import { api } from '../lib/client-api';
import { Badge, Button, Field, Feedback, Input, SectionHeading, Select, Textarea } from './ui';
import { Modal } from './modal';

type Draft = {
  name: string;
  slug: string;
  description: string;
  category: string;
  material: string;
  imageUrl: string;
  published: boolean;
  kind: ProductKind;
  productType: string;
  isSample: boolean;
  regenerateCode: boolean;
};

type KindDraft = {
  id?: string;
  key: string;
  label: string;
  prefix: string;
  types: string[];
  newTypeInput: string;
  sortOrder: number;
};

const empty: Draft = {
  name: '',
  slug: '',
  description: '',
  category: 'Buttons',
  material: '',
  imageUrl: '',
  published: false,
  kind: 'BUTTON',
  productType: 'FOURHOLE',
  isSample: false,
  regenerateCode: false,
};

const emptyKind: KindDraft = {
  key: '',
  label: '',
  prefix: '',
  types: ['GENERAL'],
  newTypeInput: '',
  sortOrder: 0,
};

const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120).replace(/-$/, '');

export function ProductLibrary({
  initialProducts,
  initialKinds,
}: {
  initialProducts: Product[];
  initialKinds?: AccessoryKind[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [products, setProducts] = useState(initialProducts);
  const [kinds, setKinds] = useState<AccessoryKind[]>(
    initialKinds && initialKinds.length
      ? initialKinds
      : defaultProductKinds.map((k, idx) => ({
          id: k.value,
          key: k.value,
          label: k.label,
          prefix: k.prefix,
          types: k.types,
          sortOrder: idx + 1,
        })),
  );
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [editor, setEditor] = useState<Product | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(empty);
  const [slugEdited, setSlugEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deleting, setDeleting] = useState<Product | null>(null);

  const [kindsOpen, setKindsOpen] = useState(false);
  const [kindDraft, setKindDraft] = useState<KindDraft | null>(null);
  const [kindBusy, setKindBusy] = useState(false);
  const [kindError, setKindError] = useState('');

  useEffect(() => {
    if (params.get('new') === '1') {
      setDraft(empty);
      setEditor('new');
      router.replace('/admin/products', { scroll: false });
    }
  }, [params, router]);

  const filtered = products.filter(
    (product) =>
      `${product.name} ${product.code} ${product.kind} ${product.productType} ${product.category || ''} ${product.material || ''}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (status === 'all' || product.published === (status === 'published')),
  );

  const selectedKind =
    kinds.find((item) => item.key === draft.kind) ||
    kinds[0] || { id: 'OTHER', key: 'OTHER', label: 'Other', prefix: 'OTHR', types: ['GENERAL'], sortOrder: 99 };

  function edit(product: Product | 'new') {
    setError('');
    setSlugEdited(product !== 'new');
    const firstKind = kinds[0];
    setDraft(
      product === 'new'
        ? {
            ...empty,
            kind: firstKind?.key || 'BUTTON',
            productType: firstKind?.types[0] || 'GENERAL',
            category: firstKind?.label || 'Buttons',
          }
        : {
            name: product.name,
            slug: product.slug,
            description: product.description,
            category: product.category || '',
            material: product.material || '',
            imageUrl: product.imageUrl || '',
            published: product.published,
            kind: product.kind,
            productType: product.productType,
            isSample: product.isSample,
            regenerateCode: false,
          },
    );
    setEditor(product);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const id = editor && editor !== 'new' ? editor.id : null;
      const { imageUrl, ...rest } = draft;
      const product = await api<Product>(`admin/products${id ? `/${id}` : ''}`, {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify({ ...rest, ...(imageUrl ? { imageUrl } : { imageUrl: undefined }) }),
      });
      setProducts((current) => [product, ...current.filter((item) => item.id !== product.id)]);
      if (product.productType) {
        setKinds((prev) =>
          prev.map((k) =>
            k.key === product.kind && !k.types.includes(product.productType)
              ? { ...k, types: [...k.types, product.productType] }
              : k,
          ),
        );
      }
      setNotice(`${product.name} ${id ? 'updated' : 'added'}${product.published ? ' and published' : ' as a draft'}.`);
      setEditor(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    setError('');
    try {
      await api(`admin/products/${deleting.id}`, { method: 'DELETE' });
      setProducts((current) => current.filter((item) => item.id !== deleting.id));
      setNotice(`${deleting.name} deleted.`);
      setDeleting(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete product');
    } finally {
      setBusy(false);
    }
  }

  async function uploadImage(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await fetch(publicPath('/api/upload'), { method: 'POST', body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Image upload failed');
      setDraft((current) => ({ ...current, imageUrl: data.imageUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function saveKind(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!kindDraft) return;
    setKindBusy(true);
    setKindError('');
    try {
      const extra = kindDraft.newTypeInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      const finalTypes = extra && !kindDraft.types.includes(extra) ? [...kindDraft.types, extra] : kindDraft.types;
      const payload = {
        key: kindDraft.key,
        label: kindDraft.label,
        prefix: kindDraft.prefix,
        types: finalTypes,
        sortOrder: Number(kindDraft.sortOrder) || 0,
      };
      const saved = await api<AccessoryKind>(
        `admin/accessory-kinds${kindDraft.id ? `/${kindDraft.id}` : ''}`,
        { method: kindDraft.id ? 'PUT' : 'POST', body: JSON.stringify(payload) },
      );
      setKinds((prev) =>
        [...prev.filter((k) => k.id !== saved.id), saved].sort(
          (a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label),
        ),
      );
      setKindDraft(null);
      setNotice(`Accessory kind "${saved.label}" ${kindDraft.id ? 'updated' : 'created'}.`);
      router.refresh();
    } catch (err) {
      setKindError(err instanceof Error ? err.message : 'Unable to save accessory kind');
    } finally {
      setKindBusy(false);
    }
  }

  async function deleteKind(kindItem: AccessoryKind) {
    if (!window.confirm(`Delete accessory kind "${kindItem.label}" (${kindItem.key})?`)) return;
    setKindBusy(true);
    setKindError('');
    try {
      await api(`admin/accessory-kinds/${kindItem.id}`, { method: 'DELETE' });
      setKinds((prev) => prev.filter((k) => k.id !== kindItem.id));
      setNotice(`Accessory kind "${kindItem.label}" deleted.`);
      router.refresh();
    } catch (err) {
      setKindError(err instanceof Error ? err.message : 'Unable to delete accessory kind');
    } finally {
      setKindBusy(false);
    }
  }

  return (
    <>
      <SectionHeading
        eyebrow="GARMENT ACCESSORIES / PRODUCT LIBRARY"
        title="Considered, down to the detail."
        description="Buttons, zippers, accessory kinds, and finishing touches. Manage product kinds, codes, images, and catalog visibility."
        action={
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setKindError('');
                setKindDraft(null);
                setKindsOpen(true);
              }}
              className="inline-flex items-center gap-2 border border-line bg-white px-4 py-3 text-xs hover:border-ink"
            >
              <Layers size={15} />
              Accessory kinds ({kinds.length})
            </button>
            <Link
              href="/admin/stickers"
              className="inline-flex items-center gap-2 border border-line bg-white px-4 py-3 text-xs hover:border-ink"
            >
              <Printer size={15} />
              Print stickers
            </Link>
            <Button onClick={() => edit('new')}>
              <Plus size={15} />
              Add a product
            </Button>
          </div>
        }
      />

      {notice && (
        <div className="mb-6 flex items-start justify-between bg-sage">
          <Feedback message={notice} />
          <button className="p-4 text-muted" onClick={() => setNotice('')} aria-label="Dismiss notification">
            <X size={14} />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-3.5 text-muted" size={15} />
          <Input
            aria-label="Search products"
            placeholder="Find a product, code or material…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex w-full items-center gap-4 sm:w-auto">
          <p className="whitespace-nowrap text-[10px] text-muted">
            {filtered.length} of {products.length} products
          </p>
          <Select
            aria-label="Filter by publication status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-auto"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </Select>
        </div>
      </div>

      {filtered.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-160 border-collapse text-left">
            <thead className="text-[9px] uppercase tracking-[.12em] text-muted">
              <tr className="border-b border-line">
                <th className="py-5 pr-4 font-medium">Product / {String(products.length).padStart(2, '0')}</th>
                <th className="px-4 font-medium">Kind / Category</th>
                <th className="px-4 font-medium">Status</th>
                <th className="px-4 font-medium">Last refined</th>
                <th className="text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product, index) => (
                <tr key={product.id} className="border-b border-line transition-colors hover:bg-white/60">
                  <td className="py-5 pr-4">
                    <div className="flex items-center gap-4">
                      <span className="w-4 text-[9px] text-muted/60">{String(index + 1).padStart(2, '0')}</span>
                      <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden bg-sage">
                        {product.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={publicPath(product.imageUrl)} alt="" loading="lazy" className="size-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <Package size={19} strokeWidth={1.2} className="text-ink/50" />
                        )}
                      </div>
                      <div>
                        <p className="text-[13px] font-medium">{product.name}</p>
                        <p className="mt-1 font-mono text-[10px] font-semibold text-ink">{product.code}</p>
                        {product.isSample && (
                          <span className="mt-1 inline-block text-[9px] uppercase tracking-widest text-brand-purple">
                            Sample product
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 text-xs text-muted">
                    <p className="font-medium text-ink">{kinds.find((k) => k.key === product.kind)?.label || product.kind}</p>
                    <p className="text-[11px]">{product.category || 'Uncategorised'}</p>
                  </td>
                  <td className="px-4">
                    <Badge active={product.published}>{product.published ? 'Published' : 'Draft'}</Badge>
                  </td>
                  <td className="px-4 text-[11px] text-muted">
                    {new Intl.DateTimeFormat('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      timeZone: 'Asia/Dhaka',
                    }).format(new Date(product.updatedAt))}
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/admin/stickers?product=${product.id}`}
                        aria-label={`Print sticker for ${product.name}`}
                        className="p-3 text-muted hover:bg-sage hover:text-ink"
                      >
                        <Printer size={15} />
                      </Link>
                      <button
                        onClick={() => edit(product)}
                        aria-label={`Edit ${product.name}`}
                        className="p-3 text-muted hover:bg-sage hover:text-ink"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => {
                          setError('');
                          setDeleting(product);
                        }}
                        aria-label={`Delete ${product.name}`}
                        className="p-3 text-muted hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex min-h-85 flex-col items-center justify-center border-b border-line px-6 py-16 text-center">
          <Package size={33} strokeWidth={1} className="mb-5 text-muted/50" />
          <h2 className="font-[var(--font-display)] text-2xl font-semibold tracking-tight">
            {products.length ? 'No details match just yet.' : 'A blank page. A world of possibilities.'}
          </h2>
          <p className="mb-6 mt-3 max-w-sm text-sm leading-7 text-muted">
            {products.length
              ? 'Try another search or choose a different status.'
              : 'Add your first product to begin shaping the collection. It stays private until you publish it.'}
          </p>
          {!products.length && (
            <Button onClick={() => edit('new')}>
              <Plus size={14} />
              Add your first product
            </Button>
          )}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between text-[10px] text-muted">
        <span>Private drafts. Thoughtfully published.</span>
        <Link href="/productscategory" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-ink">
          View live catalogue
          <ArrowUpRight size={13} />
        </Link>
      </div>

      {/* Product Add/Edit Modal */}
      {editor && (
        <Modal
          title={editor === 'new' ? 'A new finishing touch.' : 'Refine the details.'}
          subtitle={editor === 'new' ? 'ADD TO THE COLLECTION' : 'EDIT PRODUCT'}
          onClose={() => setEditor(null)}
          busy={busy}
        >
          <form onSubmit={save} className="space-y-5">
            <Field label="Product name">
              <Input
                value={draft.name}
                required
                minLength={2}
                maxLength={120}
                autoFocus
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    name: event.target.value,
                    ...(!slugEdited ? { slug: slugify(event.target.value) } : {}),
                  })
                }
                placeholder="e.g. Cotton woven label"
              />
            </Field>

            <div className="grid items-start gap-5 sm:grid-cols-2">
              <div>
                <Field label="Accessory kind">
                  <Select
                    value={draft.kind}
                    onChange={(event) => {
                      const item = kinds.find((k) => k.key === event.target.value);
                      setDraft({
                        ...draft,
                        kind: event.target.value,
                        productType: item?.types[0] || draft.productType || 'GENERAL',
                        ...(editor === 'new' && item ? { category: item.label } : {}),
                      });
                    }}
                  >
                    {kinds.map((item) => (
                      <option key={item.key} value={item.key}>
                        {item.label} / {item.prefix}
                      </option>
                    ))}
                  </Select>
                </Field>
                <button
                  type="button"
                  onClick={() => {
                    setKindError('');
                    setKindDraft(emptyKind);
                    setKindsOpen(true);
                  }}
                  className="mt-2 inline-block text-[11px] font-medium text-brand-teal hover:underline"
                >
                  + Manage / add accessory kind
                </button>
              </div>
              <div>
                <Field label="Product type" hint="Pick a type above or enter a 1–10 char code (auto-saved to this kind).">
                  <Input
                    value={draft.productType}
                    placeholder={selectedKind?.types[0] || 'GENERAL'}
                    list="product-types"
                    required
                    pattern="[A-Z0-9]{1,10}"
                    maxLength={10}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        productType: event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
                      })
                    }
                  />
                  <datalist id="product-types">
                    {(selectedKind?.types || ['GENERAL']).map((type) => (
                      <option key={type} value={type} />
                    ))}
                  </datalist>
                </Field>
                {(selectedKind?.types?.length || 0) > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedKind.types.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setDraft({ ...draft, productType: type })}
                        className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                          draft.productType === type
                            ? 'border-ink bg-ink text-white'
                            : 'border-line bg-white text-muted hover:border-ink hover:text-ink'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="border-l-2 border-brand-teal bg-white px-4 py-3">
              <p className="mb-1 text-[9px] tracking-widest text-muted">PRODUCT CODE</p>
              <output className="font-mono text-sm font-semibold text-ink">
                {editor !== 'new' && !draft.regenerateCode
                  ? editor.code
                  : `${selectedKind.prefix}${draft.productType || 'TYPE'}0001`}
              </output>
              {editor === 'new' ? (
                <p className="mt-2 text-[10px] leading-5 text-muted">
                  Format preview. The next available serial number is assigned automatically when saved.
                </p>
              ) : (
                <label className="mt-2 flex items-center gap-2 text-[11px] text-muted">
                  <input
                    type="checkbox"
                    checked={draft.regenerateCode}
                    onChange={(e) => setDraft({ ...draft, regenerateCode: e.target.checked })}
                    className="size-3.5 accent-ink"
                  />
                  Regenerate product code if kind/type changed
                </label>
              )}
            </div>

            <Field label="Product slug" hint="A unique reference using lowercase letters, numbers and hyphens.">
              <Input
                value={draft.slug}
                required
                maxLength={120}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                onChange={(event) => {
                  setSlugEdited(true);
                  setDraft({ ...draft, slug: event.target.value });
                }}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Category">
                <Input
                  value={draft.category}
                  maxLength={80}
                  placeholder="e.g. Woven labels"
                  onChange={(event) => setDraft({ ...draft, category: event.target.value })}
                />
              </Field>
              <Field label="Material">
                <Input
                  value={draft.material}
                  maxLength={120}
                  placeholder="e.g. Cotton"
                  onChange={(event) => setDraft({ ...draft, material: event.target.value })}
                />
              </Field>
            </div>

            <Field label="Description">
              <Textarea
                value={draft.description}
                rows={4}
                required
                minLength={10}
                maxLength={5000}
                placeholder="Describe the details, finish and intended use…"
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              />
            </Field>

            <Field
              label="Product image"
              hint="Upload a local photo (JPG/PNG/WebP, max 5 MB) or enter an HTTPS / local /images/products/ path."
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Input
                    value={draft.imageUrl}
                    maxLength={2048}
                    placeholder="/images/products/example.jpg or https://…"
                    onChange={(event) => setDraft({ ...draft, imageUrl: event.target.value })}
                    className="flex-1"
                  />
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:border-ink">
                    <Upload size={14} />
                    {uploading ? 'Uploading…' : 'Upload photo'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/svg+xml"
                      className="hidden"
                      disabled={uploading || busy}
                      onChange={(event) => uploadImage(event.target.files?.[0])}
                    />
                  </label>
                </div>
                {draft.imageUrl && (
                  <div className="flex items-center justify-between gap-3 border border-line bg-white p-2">
                    <div className="flex min-w-0 items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={publicPath(draft.imageUrl)} alt="Product preview" className="size-14 rounded-sm bg-sage object-cover" />
                      <span className="truncate text-[11px] text-muted">{draft.imageUrl}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, imageUrl: '' })}
                      className="px-2 py-1 text-xs text-red-700 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </Field>

            <label className="flex items-center gap-3 text-xs text-muted">
              <input
                type="checkbox"
                className="size-4 accent-ink"
                checked={draft.isSample}
                onChange={(event) => setDraft({ ...draft, isSample: event.target.checked })}
              />
              Mark as a sample / demonstration product
            </label>

            <label className="flex items-start gap-3 border border-line bg-white p-4">
              <input
                type="checkbox"
                className="mt-1 size-4 accent-ink"
                checked={draft.published}
                onChange={(event) => setDraft({ ...draft, published: event.target.checked })}
              />
              <span className="text-xs font-medium">
                Publish to the website
                <span className="mt-1 block text-[11px] font-normal leading-5 text-muted">
                  Leave unchecked to keep this product as a private draft.
                </span>
              </span>
            </label>

            <Feedback message={error} error />

            <div className="flex justify-end gap-3 border-t border-line pt-5">
              <button disabled={busy} type="button" onClick={() => setEditor(null)} className="px-4 text-xs text-muted">
                Cancel
              </button>
              <Button type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save product'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Accessory Kinds CRUD Modal */}
      {kindsOpen && (
        <Modal
          title="Accessory Kinds"
          subtitle="MANAGE ACCESSORY KINDS & CODE PREFIXES"
          onClose={() => {
            setKindsOpen(false);
            setKindDraft(null);
          }}
          busy={kindBusy}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-muted">
                Add, edit, or remove accessory kinds, their product code prefix, and suggested product types.
              </p>
              <Button
                type="button"
                className="shrink-0 whitespace-nowrap"
                onClick={() => {
                  setKindError('');
                  setKindDraft({ ...emptyKind, sortOrder: kinds.length + 1 });
                }}
              >
                <Plus size={14} className="shrink-0" /> Add kind
              </Button>
            </div>

            {kindError ? <Feedback message={kindError} error /> : null}

            {kindDraft && (
              <form onSubmit={saveKind} className="space-y-4 border border-line bg-white p-4">
                <p className="text-xs font-semibold text-ink">
                  {kindDraft.id ? `Edit "${kindDraft.label}"` : 'New Accessory Kind'}
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Key (uppercase)" hint="e.g. BADGE">
                    <Input
                      required
                      value={kindDraft.key}
                      placeholder="BADGE"
                      maxLength={24}
                      onChange={(e) =>
                        setKindDraft({
                          ...kindDraft,
                          key: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '_'),
                        })
                      }
                    />
                  </Field>
                  <Field label="Display Label" hint="e.g. Metal Badges">
                    <Input
                      required
                      value={kindDraft.label}
                      placeholder="Metal Badges"
                      maxLength={60}
                      onChange={(e) => setKindDraft({ ...kindDraft, label: e.target.value })}
                    />
                  </Field>
                  <Field label="Code Prefix" hint="1–6 chars, e.g. BADG">
                    <Input
                      required
                      value={kindDraft.prefix}
                      placeholder="BADG"
                      maxLength={6}
                      onChange={(e) =>
                        setKindDraft({
                          ...kindDraft,
                          prefix: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
                        })
                      }
                    />
                  </Field>
                </div>
                <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
                  <Field label="Product Types" hint="Click × on a type to remove it, or add a new 1–10 char type below.">
                    <div className="space-y-2 rounded-sm border border-line bg-canvas/40 p-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {kindDraft.types.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 rounded-sm border border-line bg-white px-2 py-1 font-mono text-[11px] font-medium text-ink"
                          >
                            {t}
                            <button
                              type="button"
                              onClick={() =>
                                setKindDraft({
                                  ...kindDraft,
                                  types: kindDraft.types.filter((item) => item !== t),
                                })
                              }
                              aria-label={`Remove ${t}`}
                              className="text-muted hover:text-red-700"
                            >
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                        {kindDraft.types.length === 0 ? (
                          <span className="text-[11px] text-muted">No types yet — add one below.</span>
                        ) : null}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={kindDraft.newTypeInput}
                          maxLength={10}
                          placeholder="Add new type (e.g. ENAMEL)"
                          onChange={(e) =>
                            setKindDraft({
                              ...kindDraft,
                              newTypeInput: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
                            })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const next = kindDraft.newTypeInput.trim();
                              if (next && !kindDraft.types.includes(next)) {
                                setKindDraft({
                                  ...kindDraft,
                                  types: [...kindDraft.types, next],
                                  newTypeInput: '',
                                });
                              }
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = kindDraft.newTypeInput.trim();
                            if (next && !kindDraft.types.includes(next)) {
                              setKindDraft({
                                ...kindDraft,
                                types: [...kindDraft.types, next],
                                newTypeInput: '',
                              });
                            }
                          }}
                          className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-line bg-white px-3 text-xs font-medium hover:border-ink"
                        >
                          <Plus size={13} /> Add
                        </button>
                      </div>
                    </div>
                  </Field>
                  <Field label="Sort Order">
                    <Input
                      type="number"
                      min={0}
                      value={kindDraft.sortOrder}
                      onChange={(e) => setKindDraft({ ...kindDraft, sortOrder: Number(e.target.value) || 0 })}
                    />
                  </Field>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setKindDraft(null)}
                    className="px-3 text-xs text-muted"
                  >
                    Cancel
                  </button>
                  <Button type="submit" disabled={kindBusy}>
                    {kindBusy ? 'Saving…' : 'Save kind'}
                  </Button>
                </div>
              </form>
            )}

            <div className="max-h-96 overflow-y-auto border-y border-line">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="text-[9px] uppercase tracking-[.12em] text-muted">
                  <tr className="border-b border-line">
                    <th className="py-3 pr-3">Label</th>
                    <th className="px-3">Key / Prefix</th>
                    <th className="px-3">Types</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {kinds.map((k) => (
                    <tr key={k.id} className="border-b border-line last:border-b-0">
                      <td className="py-3 pr-3 font-medium text-ink">{k.label}</td>
                      <td className="px-3 font-mono text-[11px]">
                        {k.key} <span className="text-muted">({k.prefix})</span>
                      </td>
                      <td className="px-3 text-[11px] text-muted">{k.types.join(', ')}</td>
                      <td className="py-2 text-right">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setKindError('');
                              setKindDraft({
                                id: k.id,
                                key: k.key,
                                label: k.label,
                                prefix: k.prefix,
                                types: [...k.types],
                                newTypeInput: '',
                                sortOrder: k.sortOrder,
                              });
                            }}
                            className="p-2 text-muted hover:bg-sage hover:text-ink"
                            title="Edit kind"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteKind(k)}
                            className="p-2 text-muted hover:bg-red-50 hover:text-red-700"
                            title="Delete kind"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Product Modal */}
      {deleting && (
        <Modal title="Remove this detail?" subtitle="DELETE PRODUCT" onClose={() => setDeleting(null)} busy={busy}>
          <p className="mb-6 text-sm leading-7 text-muted">
            “{deleting.name}” will be permanently removed from the library and the public catalogue.
          </p>
          <Feedback message={error} error />
          <div className="mt-6 flex justify-end gap-4">
            <button disabled={busy} onClick={() => setDeleting(null)} className="text-xs text-muted">
              Keep product
            </button>
            <Button disabled={busy} onClick={remove} className="bg-red-800 hover:bg-red-900">
              {busy ? 'Deleting…' : 'Delete product'}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
