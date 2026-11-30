'use client';
import { useState } from 'react';
import { Check, Copy, Mail, Package, Search, X } from 'lucide-react';
import type { Product } from '../lib/types';
import { Input, Button } from './ui';
import { Modal } from './modal';

export function PublicCatalogue({
  products,
  initialCategory = 'All accessories',
}: {
  products: Product[];
  initialCategory?: string;
}) {
  const categories = [
    'All accessories',
    ...Array.from(new Set(products.map(product => product.category).filter((value): value is string => !!value))),
  ];
  const validInitial = categories.includes(initialCategory) ? initialCategory : 'All accessories';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(validInitial);
  const [selected, setSelected] = useState<Product | null>(null);
  const [copiedCode, setCopiedCode] = useState('');

  const filtered = products.filter(
    product =>
      (category === 'All accessories' || product.category === category) &&
      `${product.name} ${product.code} ${product.productType} ${product.category || ''} ${product.material || ''} ${product.description}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(current => (current === code ? '' : current)), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  }

  if (!products.length) {
    return (
      <section className="border-y border-slate-200 py-20">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#B4771F]">The Collection / Coming Soon</p>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold tracking-tight text-slate-950">
          Good things are in the details.
        </h2>
        <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600">
          We’re putting the finishing touches on our catalogue. Check back soon to discover the collection.
        </p>
      </section>
    );
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4">
        <div className="flex flex-wrap gap-2">
          {categories.map(item => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                category === item
                  ? 'bg-slate-950 text-white shadow-sm'
                  : 'border border-transparent text-slate-600 hover:border-slate-200 hover:bg-white hover:text-slate-950'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-3.5 text-slate-400" />
          <Input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search by name, code or material…"
            aria-label="Search the collection"
            className="pl-9 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-2.5 p-1 text-slate-400 hover:text-slate-900"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
        <span>{filtered.length} {filtered.length === 1 ? 'accessory' : 'accessories'} in view</span>
        {category !== 'All accessories' && (
          <button type="button" onClick={() => setCategory('All accessories')} className="text-[#B4771F] hover:underline">
            Show all categories
          </button>
        )}
      </div>

      {filtered.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(product => (
            <article
              key={product.id}
              onClick={() => setSelected(product)}
              className="group flex cursor-pointer flex-col rounded-xl border border-black/5 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-[#F7F6F3] p-4">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-center text-slate-400">
                    <Package size={36} strokeWidth={0.8} className="mx-auto mb-3" />
                    <p className="text-[11px] uppercase tracking-widest">Image to follow</p>
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col px-1 pt-4">
                <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-stone-500">
                  <span className="truncate">{product.category || 'The collection'}</span>
                  <span className="shrink-0 font-mono text-[#B4771F]">{product.code}</span>
                </div>
                <h2 className="font-[var(--font-display)] text-lg font-semibold tracking-tight text-slate-950">
                  {product.name}
                </h2>
                {product.material && (
                  <p className="mt-1 text-xs font-medium text-stone-500">{product.material}</p>
                )}
                <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">{product.description}</p>
                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-semibold text-slate-900 group-hover:text-[#B4771F]">
                  <span>View specifications</span>
                  <span className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">&#8599;</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="border-y border-slate-200 py-16 text-center">
          <p className="text-sm text-slate-600">No products match your current filter.</p>
          <button
            type="button"
            onClick={() => { setQuery(''); setCategory('All accessories'); }}
            className="mt-4 text-xs font-semibold text-[#B4771F] hover:underline"
          >
            Reset filters
          </button>
        </div>
      )}

      {selected && (
        <Modal title={selected.name} subtitle={selected.category || 'THE COLLECTION'} onClose={() => setSelected(null)}>
          <div className="space-y-6">
            <div className="flex items-center justify-center overflow-hidden rounded-xl border border-black/5 bg-[#F7F6F3] p-6">
              {selected.imageUrl ? (
                <img
                  src={selected.imageUrl}
                  alt={selected.name}
                  className="max-h-80 w-full object-contain mix-blend-multiply"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-56 items-center justify-center text-slate-400">
                  <Package size={40} strokeWidth={1} />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-widest text-stone-500">Product Code</p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#B4771F]">{selected.code}</p>
              </div>
              <button
                type="button"
                onClick={() => copyCode(selected.code)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
              >
                {copiedCode === selected.code ? <Check size={14} className="text-brand-green" /> : <Copy size={14} />}
                {copiedCode === selected.code ? 'Copied code' : 'Copy code'}
              </button>
            </div>

            <div className="grid gap-4 text-xs sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-[#FAF9F7] p-4">
                <p className="text-[11px] font-medium uppercase tracking-widest text-stone-500">Material &amp; Finish</p>
                <p className="mt-1.5 font-semibold text-slate-900">{selected.material || 'Custom finish available'}</p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-[#FAF9F7] p-4">
                <p className="text-[11px] font-medium uppercase tracking-widest text-stone-500">Type / Series</p>
                <p className="mt-1.5 font-semibold text-slate-900">{selected.kind} · {selected.productType}</p>
              </div>
            </div>

            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{selected.description}</p>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
              <a
                href={`mailto:hrd@oceantrims.com?subject=${encodeURIComponent(`Sample Inquiry: ${selected.name} (${selected.code})`)}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-950 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <Mail size={15} />
                Request sample / inquiry
              </a>
              <Button type="button" onClick={() => setSelected(null)} className="border border-slate-300 bg-white !text-slate-800 hover:!bg-slate-50">
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
