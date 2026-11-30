'use client';
import { publicPath } from '../lib/public-path';

import { useMemo, useState } from 'react';
import Link from 'next/link';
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
  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      if (p.category) map.set(p.category, (map.get(p.category) || 0) + 1);
    }
    return map;
  }, [products]);

  const categories = ['All accessories', ...Array.from(categoryCounts.keys())];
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

  return (
    <>
      {/* TOP HEADER + DEDICATED SEARCH BAR */}
      <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2.5">
            <span className="h-px w-6 bg-[#0E6BA8]" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">
              The Ocean Trims Collection
            </span>
          </div>
          <h1 className="font-[var(--font-display)] text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 md:text-5xl lg:text-[3.4rem]">
            Finishing touches.
            <br />
            <span className="font-serif font-normal italic tracking-normal text-[#0E6BA8]">
              A lasting identity.
            </span>
          </h1>
        </div>

        <div className="flex w-full flex-col gap-3 lg:max-w-sm lg:items-end">
          <div className="relative w-full">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search by name, code or material…"
              aria-label="Search the collection"
              className="rounded-xl border-slate-200 bg-white py-3 pl-10 pr-10 shadow-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-900"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <p className="text-xs leading-relaxed text-slate-500 lg:text-right">
            Buttons, snaps, rivets, eyelets and zippers. Click any trim to inspect its code and specifications.
          </p>
        </div>
      </div>

      {!products.length ? (
        <section className="border-y border-slate-200 py-20">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">The Collection / Coming Soon</p>
          <h2 className="font-[var(--font-display)] text-3xl font-semibold tracking-tight text-slate-950">
            Good things are in the details.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600">
            We’re putting the finishing touches on our catalogue. Check back soon to discover the collection.
          </p>
        </section>
      ) : (
        <>
          {/* FULL-WIDTH SCALABLE CATEGORY FILTER BAR */}
          <div className="mb-6 border-y border-slate-200 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map(item => {
                const count = item === 'All accessories' ? products.length : (categoryCounts.get(item) || 0);
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-all ${
                      active
                        ? 'bg-slate-950 text-white shadow-sm'
                        : 'border border-slate-200/80 bg-white text-slate-600 hover:border-[#0E6BA8]/40 hover:text-slate-950'
                    }`}
                  >
                    <span>{item}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        active ? 'bg-white/15 text-white' : 'bg-[#F5F3EF] text-slate-500'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs font-medium uppercase tracking-wider text-slate-500">
            <span>
              {filtered.length} {filtered.length === 1 ? 'accessory' : 'accessories'} in view
            </span>
            {(category !== 'All accessories' || query) && (
              <button
                type="button"
                onClick={() => {
                  setCategory('All accessories');
                  setQuery('');
                }}
                className="font-semibold text-[#0E6BA8] hover:underline"
              >
                Show all categories
              </button>
            )}
          </div>

          {filtered.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
              {filtered.map(product => (
                <article
                  key={product.id}
                  onClick={() => setSelected(product)}
                  className="group flex cursor-pointer flex-col rounded-2xl border border-black/5 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0E6BA8]/35 hover:shadow-lg"
                >
                  <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-[#F7F6F3] p-4">
                    {product.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={publicPath(product.imageUrl)}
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
                      <span className="shrink-0 font-mono font-semibold text-[#0E6BA8]">{product.code}</span>
                    </div>
                    <h2 className="font-[var(--font-display)] text-lg font-semibold tracking-tight text-slate-950">
                      {product.name}
                    </h2>
                    {product.material && (
                      <p className="mt-1 text-xs font-medium text-stone-500">{product.material}</p>
                    )}
                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">{product.description}</p>
                    <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-semibold text-slate-900 group-hover:text-[#0E6BA8]">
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
                onClick={() => {
                  setQuery('');
                  setCategory('All accessories');
                }}
                className="mt-4 text-xs font-semibold text-[#0E6BA8] hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}
        </>
      )}

      {selected && (
        <Modal title={selected.name} subtitle={selected.category || 'THE COLLECTION'} onClose={() => setSelected(null)}>
          <div className="space-y-6">
            <div className="flex items-center justify-center overflow-hidden rounded-xl border border-black/5 bg-[#F7F6F3] p-6">
              {selected.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={publicPath(selected.imageUrl)}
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
                <p className="mt-1 font-mono text-sm font-semibold text-[#0E6BA8]">{selected.code}</p>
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
              <Link
                href={`/contact?topic=sample-kit`}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#0E6BA8] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#0A5587]"
              >
                <Mail size={15} />
                Request sample / inquiry
              </Link>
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
