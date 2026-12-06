'use client';
import { publicPath } from '../lib/public-path';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Plus, Search, Pencil, ArrowUpRight, Package, Trash2, X, Printer, Upload, Layers, Eye } from 'lucide-react';
import type { AccessoryKind, Product, ProductKind } from '../lib/types';
import { compactProductCode, formatProductCode } from '../lib/product-code';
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
  size: string;
  weight: string;
  imageUrls: string[];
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

type ProductField = 'kind' | 'productType' | 'name' | 'description' | 'slug';
type ProductFieldErrors = Partial<Record<ProductField, string>>;

const empty: Draft = {
  name: '',
  slug: '',
  description: '',
  category: 'Buttons',
  material: '',
  size: '',
  weight: '',
  imageUrls: [],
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
  const [previewing, setPreviewing] = useState<Product | null>(null);
  const [previewImageIndex, setPreviewImageIndex] = useState(0);
  const [draft, setDraft] = useState<Draft>(empty);
  const [fieldErrors, setFieldErrors] = useState<ProductFieldErrors>({});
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
      setSlugEdited(false);
      setFieldErrors({});
      setError('');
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
    setFieldErrors({});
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
            size: product.size || '',
            weight: product.weight || '',
            imageUrls: product.imageUrls?.length ? product.imageUrls.slice(0, 5) : product.imageUrl ? [product.imageUrl] : [],
            published: product.published,
            kind: product.kind,
            productType: product.productType,
            isSample: product.isSample,
            regenerateCode: false,
          },
    );
    setEditor(product);
  }

  function validateProductDraft(): ProductFieldErrors {
    const errors: ProductFieldErrors = {};
    if (!kinds.some((item) => item.key === draft.kind)) errors.kind = 'Choose a product category.';
    if (!/^[A-Z0-9]{1,10}$/.test(draft.productType.trim())) errors.productType = 'Enter a product type using 1–10 letters or numbers.';
    if (draft.name.trim().length < 2) errors.name = 'Product name must be at least 2 characters.';
    if (draft.description.trim().length < 10) errors.description = 'Description must be at least 10 characters.';
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug.trim())) errors.slug = 'Use lowercase letters and numbers, separated by single hyphens.';
    return errors;
  }

  function clearFieldError(field: ProductField) {
    setError('');
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateProductDraft();
    setFieldErrors(validationErrors);
    const firstInvalidField = (['kind', 'productType', 'name', 'description', 'slug'] as const)
      .find((field) => validationErrors[field]);
    if (firstInvalidField) {
      setError('Complete the required fields below to save this product.');
      requestAnimationFrame(() => {
        const fieldIds: Record<ProductField, string> = {
          kind: 'product-kind',
          productType: 'product-type-input',
          name: 'product-name-input',
          description: 'product-description-input',
          slug: 'product-slug-input',
        };
        const target = document.getElementById(fieldIds[firstInvalidField]);
        target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target?.focus({ preventScroll: true });
      });
      return;
    }
    setBusy(true);
    setError('');
    try {
      const id = editor && editor !== 'new' ? editor.id : null;
      const product = await api<Product>(`admin/products${id ? `/${id}` : ''}`, {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify({ ...draft, imageUrl: draft.imageUrls[0] || undefined }),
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

  async function uploadImages(files: FileList | null) {
    if (!files?.length) return;
    const remaining = 5 - draft.imageUrls.length;
    if (files.length > remaining) {
      setError(`You can add ${remaining} more image${remaining === 1 ? '' : 's'} (maximum 5).`);
      return;
    }
    setUploading(true);
    setError('');
    try {
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.append('file', file);
        const response = await fetch(publicPath('/api/upload'), { method: 'POST', body: form });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Image upload failed');
        setDraft((current) => ({ ...current, imageUrls: [...current.imageUrls, data.imageUrl].slice(0, 5) }));
      }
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
                        <p className="mt-1 font-mono text-[10px] font-semibold text-ink">{compactProductCode(product.code)}</p>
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
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewImageIndex(0);
                          setPreviewing(product);
                        }}
                        aria-label={`View ${product.name}`}
                        className="p-3 text-muted transition-colors hover:bg-[#EAF4FB] hover:text-[#0E6BA8]"
                      >
                        <Eye size={15} />
                      </button>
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

      {previewing && (
        <Modal
          title={previewing.name}
          subtitle="PRODUCT PREVIEW"
          onClose={() => setPreviewing(null)}
        >
          <div className="space-y-5">
            <div className="grid gap-5 md:grid-cols-[1.05fr_0.95fr]">
              <div>
                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-[#F7F6F3] p-5">
                  {(previewing.imageUrls?.length ? previewing.imageUrls : previewing.imageUrl ? [previewing.imageUrl] : []).length ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={publicPath((previewing.imageUrls?.length ? previewing.imageUrls : [previewing.imageUrl!])[previewImageIndex] || previewing.imageUrl!)}
                      alt={`${previewing.name} preview ${previewImageIndex + 1}`}
                      className="size-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="text-center text-slate-400">
                      <Package size={42} strokeWidth={1} className="mx-auto mb-3" />
                      <p className="text-[11px] uppercase tracking-widest">No product images</p>
                    </div>
                  )}
                </div>
                {(previewing.imageUrls?.length || 0) > 1 && (
                  <div className="mt-2.5 grid grid-cols-5 gap-2">
                    {previewing.imageUrls.slice(0, 5).map((image, imageIndex) => (
                      <button
                        key={`${image}-${imageIndex}`}
                        type="button"
                        aria-label={`Preview image ${imageIndex + 1}`}
                        aria-pressed={previewImageIndex === imageIndex}
                        onClick={() => setPreviewImageIndex(imageIndex)}
                        className={`aspect-square overflow-hidden rounded-lg bg-[#F7F6F3] p-1.5 transition ${previewImageIndex === imageIndex ? 'ring-2 ring-[#0E6BA8]' : 'ring-1 ring-slate-200 hover:ring-[#0E6BA8]/50'}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={publicPath(image)} alt="" className="size-full object-contain" referrerPolicy="no-referrer" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge active={previewing.published}>{previewing.published ? 'Published' : 'Draft'}</Badge>
                  {previewing.isSample && <span className="rounded-full bg-[#F2EAFE] px-2.5 py-1 text-[10px] font-medium text-[#793DAA]">Sample item</span>}
                </div>
                <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">Product code</p>
                <p className="mt-1 font-mono text-sm font-bold tracking-wide text-[#0E6BA8]">{compactProductCode(previewing.code)}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {[
                    ['Kind', kinds.find(kind => kind.key === previewing.kind)?.label || previewing.kind],
                    ['Type', previewing.productType],
                    ['Category', previewing.category || '—'],
                    ['Material', previewing.material || '—'],
                    ['Size', previewing.size || '—'],
                    ['Weight', previewing.weight || '—'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-slate-200/80 bg-[#FAF9F7] p-3">
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                      <p className="mt-1 break-words text-xs font-medium text-slate-800">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex-1 rounded-xl border border-slate-200/80 bg-white p-3.5">
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">Description</p>
                  <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-700">{previewing.description || 'No description has been added.'}</p>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
              <Button variant="secondary" type="button" onClick={() => setPreviewing(null)}>Cancel</Button>
              <Button type="button" onClick={() => { const product = previewing; setPreviewing(null); edit(product); }}>
                <Pencil size={14} /> Edit product
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Product Add/Edit Modal */}
      {editor && (
        <Modal
          title={editor === 'new' ? 'Add New Item' : 'Edit Product'}
          subtitle={editor === 'new' ? 'PRODUCT COLLECTION' : 'UPDATE PRODUCT DETAILS'}
          onClose={() => setEditor(null)}
          busy={busy}
          variant="product"
        >
          <form onSubmit={save} noValidate className="space-y-4">
            <div className="grid gap-4 rounded-2xl border border-white/90 bg-white/45 p-4 sm:grid-cols-2">
              <div>
                <Field label="Category *">
                  <Select
                    id="product-kind"
                    required
                    aria-invalid={Boolean(fieldErrors.kind)}
                    aria-describedby={fieldErrors.kind ? 'product-kind-error' : undefined}
                    className="rounded-xl border-white/90 bg-white/90 px-3.5 py-3 shadow-sm focus:border-[#8E9DF2]"
                    value={draft.kind}
                    onChange={(event) => {
                      const item = kinds.find((k) => k.key === event.target.value);
                      clearFieldError('kind');
                      setDraft({
                        ...draft,
                        kind: event.target.value,
                        productType: item?.types[0] || draft.productType || 'GENERAL',
                        ...(editor === 'new' && item ? { category: item.label } : {}),
                      });
                    }}
                  >
                    {kinds.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
                  </Select>
                </Field>
                {fieldErrors.kind && <p id="product-kind-error" className="mt-1 text-[11px] text-rose-700" role="alert">{fieldErrors.kind}</p>}
                <button
                  type="button"
                  onClick={() => {
                    setKindError('');
                    setKindDraft(emptyKind);
                    setKindsOpen(true);
                  }}
                  className="mt-2 text-[10px] font-semibold text-[#6877CF] hover:underline"
                >
                  + Manage accessory categories
                </button>
              </div>
              <div>
                <Field label="Product type *" hint="Used to generate the product code.">
                  <Input
                    id="product-type-input"
                    aria-invalid={Boolean(fieldErrors.productType)}
                    aria-describedby={fieldErrors.productType ? 'product-type-error' : undefined}
                    className="rounded-xl border-white/90 bg-white/90 px-3.5 py-3 shadow-sm focus:border-[#8E9DF2]"
                    value={draft.productType}
                    placeholder={selectedKind?.types[0] || 'GENERAL'}
                    list="product-types"
                    required
                    pattern="[A-Z0-9]{1,10}"
                    maxLength={10}
                    onChange={(event) => { clearFieldError('productType'); setDraft({ ...draft, productType: event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') }); }}
                  />
                  <datalist id="product-types">
                    {(selectedKind?.types || ['GENERAL']).map((type) => <option key={type} value={type} />)}
                  </datalist>
                </Field>
                {fieldErrors.productType && <p id="product-type-error" className="mt-1 text-[11px] text-rose-700" role="alert">{fieldErrors.productType}</p>}
                {(selectedKind?.types?.length || 0) > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedKind.types.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setDraft({ ...draft, productType: type })}
                        className={`rounded-full border px-2.5 py-1 font-mono text-[9px] transition-colors ${draft.productType === type ? 'border-[#8794EA] bg-[#E5E9FF] text-[#3F4E9B]' : 'border-white bg-white/80 text-muted hover:border-[#AAB4EF]'}`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <Field label={`Product pictures · ${draft.imageUrls.length}/5`} hint="Add up to five photos. The first image is used as the product card cover.">
              <div className="space-y-3">
                {draft.imageUrls.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {draft.imageUrls.map((image, index) => (
                      <div key={`${image}-${index}`} className="group relative aspect-square overflow-hidden rounded-xl border border-white bg-white/80 shadow-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={publicPath(image)} alt={`Product image ${index + 1}`} className="size-full object-contain p-1.5" />
                        {index === 0 && <span className="absolute bottom-1 left-1 rounded-full bg-slate-900/75 px-2 py-0.5 text-[8px] font-semibold text-white">Cover</span>}
                        <button type="button" aria-label={`Remove image ${index + 1}`} onClick={() => setDraft(current => ({ ...current, imageUrls: current.imageUrls.filter((_, imageIndex) => imageIndex !== index) }))} className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-white/95 text-slate-600 opacity-0 shadow-sm transition group-hover:opacity-100 focus:opacity-100">
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {draft.imageUrls.length < 5 && (
                  <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#AAB6E7] bg-white/55 px-3 text-xs font-semibold text-[#6877CF] transition hover:bg-white">
                    <Upload size={15} />
                    {uploading ? 'Uploading…' : `Add photos (${5 - draft.imageUrls.length} remaining)`}
                    <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/svg+xml" className="hidden" disabled={uploading || busy} onChange={(event) => { void uploadImages(event.target.files); event.currentTarget.value = ''; }} />
                  </label>
                )}
              </div>
            </Field>

            <div>
              <Field label="Product name *">
                <Input
                  id="product-name-input"
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? 'product-name-error' : undefined}
                  className="rounded-xl border-white/90 bg-white/90 px-4 py-3.5 shadow-sm focus:border-[#8E9DF2]"
                  value={draft.name}
                  required
                  minLength={2}
                  maxLength={120}
                  autoFocus
                  onChange={(event) => { clearFieldError('name'); if (!slugEdited) clearFieldError('slug'); setDraft({ ...draft, name: event.target.value, ...(!slugEdited ? { slug: slugify(event.target.value) } : {}) }); }}
                  placeholder="e.g. Cotton woven label"
                />
              </Field>
              {fieldErrors.name && <p id="product-name-error" className="mt-1 text-[11px] text-rose-700" role="alert">{fieldErrors.name}</p>}
            </div>

            <div className="rounded-xl border border-[#DFE5FF] bg-[#E6EBFF] px-4 py-3">
              <p className="mb-1 text-[10px] font-medium text-[#737FA8]">Product code (automatic)</p>
              <output className="font-mono text-sm font-bold tracking-wide text-[#394775]">
                {editor !== 'new' && !draft.regenerateCode ? compactProductCode(editor.code) : formatProductCode(selectedKind.prefix, draft.productType || 'TYPE', 1)}
              </output>
              {editor === 'new' ? (
                <p className="mt-1 text-[9px] leading-4 text-[#737FA8]">The next available number is assigned when saved.</p>
              ) : (
                <label className="mt-2 flex items-center gap-2 text-[10px] text-[#64709B]">
                  <input type="checkbox" checked={draft.regenerateCode} onChange={(event) => setDraft({ ...draft, regenerateCode: event.target.checked })} className="size-3.5 accent-[#6877CF]" />
                  Regenerate code if kind or type changes
                </label>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Size">
                <Input className="rounded-xl border-white/90 bg-white/90 px-3.5 py-3 shadow-sm focus:border-[#8E9DF2]" value={draft.size} maxLength={40} placeholder="e.g. 34" onChange={(event) => setDraft({ ...draft, size: event.target.value })} />
              </Field>
              <Field label="Weight">
                <Input className="rounded-xl border-white/90 bg-white/90 px-3.5 py-3 shadow-sm focus:border-[#8E9DF2]" value={draft.weight} maxLength={40} placeholder="e.g. 5GM/PCS" onChange={(event) => setDraft({ ...draft, weight: event.target.value })} />
              </Field>
            </div>

            <div>
              <Field label="Description *">
                <Textarea
                  id="product-description-input"
                  aria-invalid={Boolean(fieldErrors.description)}
                  aria-describedby={fieldErrors.description ? 'product-description-error' : undefined}
                  className="rounded-xl border-white/90 bg-white/90 px-3.5 py-3 shadow-sm focus:border-[#8E9DF2]"
                  value={draft.description}
                  rows={3}
                  required
                  minLength={10}
                  maxLength={5000}
                  placeholder="Describe the details, finish and intended use…"
                  onChange={(event) => { clearFieldError('description'); setDraft({ ...draft, description: event.target.value }); }}
                />
              </Field>
              {fieldErrors.description && <p id="product-description-error" className="mt-1 text-[11px] text-rose-700" role="alert">{fieldErrors.description}</p>}
            </div>

            <div>
              <Field label="Product slug *" hint="Unique URL reference using lowercase letters, numbers and hyphens.">
                <Input
                  id="product-slug-input"
                  aria-invalid={Boolean(fieldErrors.slug)}
                  aria-describedby={fieldErrors.slug ? 'product-slug-error' : undefined}
                  className="rounded-xl border-white/90 bg-white/90 px-3.5 py-3 shadow-sm focus:border-[#8E9DF2]"
                  value={draft.slug}
                  required
                  maxLength={120}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  onChange={(event) => { clearFieldError('slug'); setSlugEdited(true); setDraft({ ...draft, slug: event.target.value }); }}
                />
              </Field>
              {fieldErrors.slug && <p id="product-slug-error" className="mt-1 text-[11px] text-rose-700" role="alert">{fieldErrors.slug}</p>}
            </div>

            <details className="rounded-2xl border border-white/90 bg-white/45 p-4">
              <summary className="cursor-pointer text-xs font-semibold text-slate-700">More product details</summary>
              <div className="mt-4 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Catalogue category">
                    <Input className="rounded-xl border-white/90 bg-white/90 px-3.5 py-3 shadow-sm focus:border-[#8E9DF2]" value={draft.category} maxLength={80} placeholder="e.g. Woven labels" onChange={(event) => setDraft({ ...draft, category: event.target.value })} />
                  </Field>
                  <Field label="Material">
                    <Input className="rounded-xl border-white/90 bg-white/90 px-3.5 py-3 shadow-sm focus:border-[#8E9DF2]" value={draft.material} maxLength={120} placeholder="e.g. Cotton" onChange={(event) => setDraft({ ...draft, material: event.target.value })} />
                  </Field>
                </div>
              </div>
            </details>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-2.5 rounded-xl border border-white/90 bg-white/55 p-3 text-[10px] text-slate-600">
                <input type="checkbox" className="size-4 accent-[#6877CF]" checked={draft.isSample} onChange={(event) => setDraft({ ...draft, isSample: event.target.checked })} />
                Sample / demonstration item
              </label>
              <label className="flex items-start gap-2.5 rounded-xl border border-white/90 bg-white/55 p-3">
                <input type="checkbox" className="mt-0.5 size-4 accent-[#6877CF]" checked={draft.published} onChange={(event) => setDraft({ ...draft, published: event.target.checked })} />
                <span className="text-[10px] font-medium text-slate-700">Publish to website<span className="mt-0.5 block text-[9px] font-normal text-slate-500">Unchecked items stay private.</span></span>
              </label>
            </div>

            <Feedback message={error} error />

            <div className="flex justify-end gap-2 border-t border-white/90 pt-4">
              <button disabled={busy} type="button" onClick={() => setEditor(null)} className="rounded-full bg-white px-5 py-2.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50">
                Cancel
              </button>
              <button disabled={busy} type="submit" className="rounded-full bg-gradient-to-r from-[#7886F0] to-[#D77FC7] px-6 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#8C83DE]/20 transition hover:-translate-y-0.5 disabled:opacity-50">
                {busy ? 'Saving…' : 'Save'}
              </button>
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
            <button disabled={busy} onClick={() => setDeleting(null)} className="rounded-full bg-white px-5 py-2.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50">
              Keep product
            </button>
            <Button variant="danger" disabled={busy} onClick={remove}>
              {busy ? 'Deleting…' : 'Delete product'}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
