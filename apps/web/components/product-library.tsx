'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Plus, Search, Pencil, ArrowUpRight, Package, Trash2, X, Printer, Upload } from 'lucide-react';
import type { Product, ProductKind } from '../lib/types';
import { productKinds } from '../lib/product-kinds';
import { api } from '../lib/client-api';
import { Badge, Button, Field, Feedback, Input, SectionHeading, Select, Textarea } from './ui';
import { Modal } from './modal';

type Draft = { name: string; slug: string; description: string; category: string; material: string; imageUrl: string; published: boolean; kind: ProductKind; productType: string; isSample: boolean };
const empty: Draft = { name: '', slug: '', description: '', category: 'Buttons', material: '', imageUrl: '', published: false, kind: 'BUTTON', productType: 'FOURHOLE', isSample: false };
const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120).replace(/-$/, '');

export function ProductLibrary({ initialProducts }: { initialProducts: Product[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [products, setProducts] = useState(initialProducts);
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
  useEffect(() => { if (params.get('new') === '1') { setDraft(empty); setEditor('new'); router.replace('/admin/products', { scroll: false }); } }, [params, router]);
  const filtered = products.filter(product => `${product.name} ${product.code} ${product.productType} ${product.category || ''} ${product.material || ''}`.toLowerCase().includes(query.toLowerCase()) && (status === 'all' || product.published === (status === 'published')));
  const kind = productKinds.find(item => item.value === draft.kind)!;

  function edit(product: Product | 'new') {
    setError(''); setSlugEdited(product !== 'new');
    setDraft(product === 'new' ? { ...empty } : { name: product.name, slug: product.slug, description: product.description, category: product.category || '', material: product.material || '', imageUrl: product.imageUrl || '', published: product.published, kind: product.kind, productType: product.productType, isSample: product.isSample });
    setEditor(product);
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const id = editor && editor !== 'new' ? editor.id : null;
      const { imageUrl, ...rest } = draft;
      const product = await api<Product>(`admin/products${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', body: JSON.stringify({ ...rest, ...(imageUrl ? { imageUrl } : {}) }) });
      setProducts(current => [product, ...current.filter(item => item.id !== product.id)]);
      setNotice(`${product.name} ${id ? 'updated' : 'added'}${product.published ? ' and published' : ' as a draft'}.`);
      setEditor(null); router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to save product'); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true); setError('');
    try { await api(`admin/products/${deleting.id}`, { method: 'DELETE' }); setProducts(current => current.filter(item => item.id !== deleting.id)); setNotice(`${deleting.name} deleted.`); setDeleting(null); router.refresh(); }
    catch (error) { setError(error instanceof Error ? error.message : 'Unable to delete product'); }
    finally { setBusy(false); }
  }
  async function uploadImage(file: File | undefined) {
    if (!file) return;
    setUploading(true); setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await fetch('/api/upload', { method: 'POST', body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Image upload failed');
      setDraft(current => ({ ...current, imageUrl: data.imageUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  }
  return <>
    <SectionHeading eyebrow="GARMENT ACCESSORIES / PRODUCT LIBRARY" title="Considered, down to the detail." description="Buttons, zippers and finishing touches. Each product has a permanent code, ready for a jar or sample-pot sticker." action={<div className="flex gap-3"><Link href="/admin/stickers" className="inline-flex items-center gap-2 border border-line px-4 py-3 text-xs hover:border-ink"><Printer size={15} />Print stickers</Link><Button onClick={() => edit('new')}><Plus size={15} />Add a product</Button></div>} />
    {notice && <div className="mb-6 flex items-start justify-between bg-sage"><Feedback message={notice} /><button className="p-4 text-muted" onClick={() => setNotice('')} aria-label="Dismiss notification"><X size={14} /></button></div>}
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4"><div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-3.5 text-muted" size={15} /><Input aria-label="Search products" placeholder="Find a product, code or material…" value={query} onChange={event => setQuery(event.target.value)} className="pl-10" /></div><div className="flex w-full items-center gap-4 sm:w-auto"><p className="whitespace-nowrap text-[10px] text-muted">{filtered.length} of {products.length} products</p><Select aria-label="Filter by publication status" value={status} onChange={event => setStatus(event.target.value)} className="w-auto"><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option></Select></div></div>
    {filtered.length ? <div className="overflow-x-auto"><table className="w-full min-w-160 border-collapse text-left"><thead className="text-[9px] uppercase tracking-[.12em] text-muted"><tr className="border-b border-line"><th className="py-5 pr-4 font-medium">Product / {String(products.length).padStart(2, '0')}</th><th className="px-4 font-medium">Category</th><th className="px-4 font-medium">Status</th><th className="px-4 font-medium">Last refined</th><th className="text-right font-medium">Actions</th></tr></thead><tbody>{filtered.map((product, index) => <tr key={product.id} className="border-b border-line transition-colors hover:bg-white/60"><td className="py-5 pr-4"><div className="flex items-center gap-4"><span className="w-4 text-[9px] text-muted/60">{String(index + 1).padStart(2, '0')}</span><div className="flex size-12 shrink-0 items-center justify-center overflow-hidden bg-sage">{product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" className="size-full object-cover" referrerPolicy="no-referrer" /> : <Package size={19} strokeWidth={1.2} className="text-ink/50" />}</div><div><p className="text-[13px] font-medium">{product.name}</p><p className="mt-1 font-mono text-[10px] font-semibold text-ink">{product.code}</p>{product.isSample && <span className="mt-1 inline-block text-[9px] uppercase tracking-widest text-brand-purple">Sample product</span>}</div></div></td><td className="px-4 text-xs text-muted">{product.category || 'Uncategorised'}</td><td className="px-4"><Badge active={product.published}>{product.published ? 'Published' : 'Draft'}</Badge></td><td className="px-4 text-[11px] text-muted">{new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' }).format(new Date(product.updatedAt))}</td><td><div className="flex justify-end gap-1"><Link href={`/admin/stickers?product=${product.id}`} aria-label={`Print sticker for ${product.name}`} className="p-3 text-muted hover:bg-sage hover:text-ink"><Printer size={15} /></Link><button onClick={() => edit(product)} aria-label={`Edit ${product.name}`} className="p-3 text-muted hover:bg-sage hover:text-ink"><Pencil size={15} /></button><button onClick={() => { setError(''); setDeleting(product); }} aria-label={`Delete ${product.name}`} className="p-3 text-muted hover:bg-red-50 hover:text-red-700"><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div> : <div className="flex min-h-85 flex-col items-center justify-center border-b border-line px-6 py-16 text-center"><Package size={33} strokeWidth={1} className="mb-5 text-muted/50" /><h2 className="font-serif text-3xl tracking-[-.04em]">{products.length ? 'No details match just yet.' : 'A blank page. A world of possibilities.'}</h2><p className="mb-6 mt-3 max-w-sm text-sm leading-7 text-muted">{products.length ? 'Try another search or choose a different status.' : 'Add your first product to begin shaping the collection. It stays private until you publish it.'}</p>{!products.length && <Button onClick={() => edit('new')}><Plus size={14} />Add your first product</Button>}</div>}
    <div className="mt-6 flex items-center justify-between text-[10px] text-muted"><span>Private drafts. Thoughtfully published.</span><Link href="/products" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-ink">View live catalogue<ArrowUpRight size={13} /></Link></div>
    {editor && <Modal title={editor === 'new' ? 'A new finishing touch.' : 'Refine the details.'} subtitle={editor === 'new' ? 'ADD TO THE COLLECTION' : 'EDIT PRODUCT'} onClose={() => setEditor(null)} busy={busy}>
      <form onSubmit={save} className="space-y-5">
        <Field label="Product name"><Input value={draft.name} required minLength={2} maxLength={120} autoFocus onChange={event => setDraft({ ...draft, name: event.target.value, ...(!slugEdited ? { slug: slugify(event.target.value) } : {}) })} placeholder="e.g. Cotton woven label" /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Accessory kind"><Select value={draft.kind} disabled={editor !== 'new'} onChange={event => { const item = productKinds.find(item => item.value === event.target.value)!; setDraft({ ...draft, kind: item.value, productType: item.types[0], category: item.label }); }}>{productKinds.map(item => <option key={item.value} value={item.value}>{item.label} / {item.prefix}</option>)}</Select></Field>
          <Field label="Product type" hint="1–10 letters or numbers. Custom types are welcome."><Input value={draft.productType} disabled={editor !== 'new'} list="product-types" required pattern="[A-Z0-9]{1,10}" maxLength={10} onChange={event => setDraft({ ...draft, productType: event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} /><datalist id="product-types">{kind.types.map(type => <option key={type} value={type} />)}</datalist></Field>
        </div>
        <div className="border-l-2 border-brand-teal bg-white px-4 py-3"><p className="mb-1 text-[9px] tracking-widest text-muted">PRODUCT CODE</p><output className="font-mono text-sm font-semibold text-ink">{editor !== 'new' ? editor.code : `${kind.prefix}${draft.productType || 'TYPE'}0001`}</output><p className="mt-2 text-[10px] leading-5 text-muted">{editor === 'new' ? 'Format preview. The next available serial number is assigned automatically when saved.' : 'Kind, type and code stay fixed so your printed stickers remain valid.'}</p></div>
        <Field label="Product slug" hint="A unique reference using lowercase letters, numbers and hyphens."><Input value={draft.slug} required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" onChange={event => { setSlugEdited(true); setDraft({ ...draft, slug: event.target.value }); }} /></Field>
        <div className="grid gap-5 sm:grid-cols-2"><Field label="Category"><Input value={draft.category} maxLength={80} placeholder="e.g. Woven labels" onChange={event => setDraft({ ...draft, category: event.target.value })} /></Field><Field label="Material"><Input value={draft.material} maxLength={120} placeholder="e.g. Cotton" onChange={event => setDraft({ ...draft, material: event.target.value })} /></Field></div>
        <Field label="Description"><Textarea value={draft.description} rows={4} required minLength={10} maxLength={5000} placeholder="Describe the details, finish and intended use…" onChange={event => setDraft({ ...draft, description: event.target.value })} /></Field>
        <Field label="Product image" hint="Upload a local photo (JPG/PNG/WebP, max 5 MB) or enter an HTTPS / local /images/products/ path.">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Input value={draft.imageUrl} maxLength={2048} placeholder="/images/products/example.jpg or https://…" onChange={event => setDraft({ ...draft, imageUrl: event.target.value })} className="flex-1" />
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:border-ink">
                <Upload size={14} />
                {uploading ? 'Uploading…' : 'Upload photo'}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" className="hidden" disabled={uploading || busy} onChange={event => uploadImage(event.target.files?.[0])} />
              </label>
            </div>
            {draft.imageUrl && (
              <div className="flex items-center gap-3 border border-line bg-white p-2">
                <img src={draft.imageUrl} alt="Product preview" className="size-14 rounded-sm object-cover bg-sage" />
                <span className="truncate text-[11px] text-muted">{draft.imageUrl}</span>
              </div>
            )}
          </div>
        </Field>
        <label className="flex items-center gap-3 text-xs text-muted"><input type="checkbox" className="size-4 accent-ink" checked={draft.isSample} onChange={event => setDraft({ ...draft, isSample: event.target.checked })} />Mark as a sample / demonstration product</label>
        <label className="flex items-start gap-3 border border-line bg-white p-4"><input type="checkbox" className="mt-1 size-4 accent-ink" checked={draft.published} onChange={event => setDraft({ ...draft, published: event.target.checked })} /><span className="text-xs font-medium">Publish to the website<span className="mt-1 block text-[11px] font-normal leading-5 text-muted">Leave unchecked to keep this product as a private draft.</span></span></label>
        <Feedback message={error} error />
        <div className="flex justify-end gap-3 border-t border-line pt-5"><button disabled={busy} type="button" onClick={() => setEditor(null)} className="px-4 text-xs text-muted">Cancel</button><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</Button></div>
      </form>
    </Modal>}
    {deleting && <Modal title="Remove this detail?" subtitle="DELETE PRODUCT" onClose={() => setDeleting(null)} busy={busy}><p className="mb-6 text-sm leading-7 text-muted">“{deleting.name}” will be permanently removed from the library and the public catalogue.</p><Feedback message={error} error /><div className="mt-6 flex justify-end gap-4"><button disabled={busy} onClick={() => setDeleting(null)} className="text-xs text-muted">Keep product</button><Button disabled={busy} onClick={remove} className="bg-red-800 hover:bg-red-900">{busy ? 'Deleting…' : 'Delete product'}</Button></div></Modal>}
  </>;
}
