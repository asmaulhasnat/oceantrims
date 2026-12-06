'use client';
import { publicPath } from '../lib/public-path';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Cable, Check, CircleDot, Copy, Layers, Mail, Package, Search, Tag, X } from 'lucide-react';
import type { Product } from '../lib/types';
import { compactProductCode } from '../lib/product-code';
import { Button, Input } from './ui';
import { Modal } from './modal';

function ProductImageGallery({ product, detail = false }: { product: Product; detail?: boolean }) {
  const images = product.imageUrls?.length ? product.imageUrls.slice(0, 5) : product.imageUrl ? [product.imageUrl] : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] || images[0];

  return (
    <div className="w-full">
      <div className={`flex items-center justify-center overflow-hidden rounded-xl bg-[#F7F6F3] ${detail ? 'h-64 p-5 sm:h-80' : 'aspect-[4/3] p-4'}`}>
        {activeImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={publicPath(activeImage)} alt={`${product.name} image ${activeIndex + 1}`} loading={detail ? 'eager' : 'lazy'} className="h-full w-full object-contain mix-blend-multiply" referrerPolicy="no-referrer" />
        ) : (
          <div className="text-center text-slate-400">
            <Package size={36} strokeWidth={0.8} className="mx-auto mb-3" />
            <p className="text-[11px] uppercase tracking-widest">Image to follow</p>
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-2 grid grid-cols-5 gap-2" aria-label="Product images">
          {images.map((image, index) => (
            <button key={`${image}-${index}`} type="button" aria-label={`Show product image ${index + 1}`} aria-pressed={activeIndex === index} onClick={(event) => { event.stopPropagation(); setActiveIndex(index); }} className={`aspect-square overflow-hidden rounded-lg bg-[#F7F6F3] p-1.5 transition ${activeIndex === index ? 'ring-2 ring-[#0E6BA8]' : 'ring-1 ring-slate-200 hover:ring-[#0E6BA8]/50'}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={publicPath(image)} alt="" loading="lazy" className="size-full object-contain mix-blend-multiply" referrerPolicy="no-referrer" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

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
  const categoryItems = Array.from(categoryCounts.entries());
  const validInitial = categories.includes(initialCategory) ? initialCategory : 'All accessories';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(validInitial);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [selected, setSelected] = useState<Product | null>(null);
  const [copiedCode, setCopiedCode] = useState('');

  const searchTerm = query.trim().toLowerCase();
  function searchableText(product: Product) {
    return `${product.name} ${product.code} ${product.productType} ${product.category || ''} ${product.material || ''} ${product.description}`.toLowerCase();
  }

  const suggestions = searchTerm
    ? products.filter(product => searchableText(product).includes(searchTerm)).slice(0, 7)
    : [];
  const filtered = products.filter(
    product =>
      (category === 'All accessories' || product.category === category) &&
      (!searchTerm || searchableText(product).includes(searchTerm)),
  );
  const showCategoryOverview = category === 'All accessories' && !showAllProducts && !searchTerm;

  function selectSuggestion(product: Product) {
    setQuery(product.name);
    setCategory('All accessories');
    setShowAllProducts(true);
    setActiveSuggestion(-1);
    setSearchFocused(false);
  }

  function getCategoryIcon(name: string) {
    if (/button|rivet|fastener/i.test(name)) return CircleDot;
    if (/zipper|closure/i.test(name)) return Cable;
    if (/hardware|elastic|thread/i.test(name)) return Layers;
    if (/label|tag|sticker/i.test(name)) return Tag;
    return Package;
  }

  function getCategoryTone(name: string, index: number) {
    if (/button|rivet|fastener/i.test(name)) return 'bg-gradient-to-br from-[#FCE1EC] to-[#FFF0F5]';
    if (/nylon|vislon|elastic|thread/i.test(name)) return 'bg-gradient-to-br from-[#EDE4FF] to-[#F7F1FF]';
    if (/zipper|closure/i.test(name)) return 'bg-gradient-to-br from-[#DCEBFF] to-[#EEF5FF]';
    if (/hardware|elastic|thread/i.test(name)) return 'bg-gradient-to-br from-[#DDF7E8] to-[#EFFBF4]';
    if (/label|tag|sticker/i.test(name)) return 'bg-gradient-to-br from-[#FFF1C7] to-[#FFF9E6]';
    const tones = [
      'bg-gradient-to-br from-[#FCE1EC] to-[#FFF0F5]',
      'bg-gradient-to-br from-[#DCEBFF] to-[#EEF5FF]',
      'bg-gradient-to-br from-[#DDF7E8] to-[#EFFBF4]',
      'bg-gradient-to-br from-[#FFF1C7] to-[#FFF9E6]',
      'bg-gradient-to-br from-[#EDE4FF] to-[#F7F1FF]',
    ];
    return tones[index % tones.length];
  }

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
      <svg aria-hidden="true" className="pointer-events-none absolute size-0 overflow-hidden">
        <defs>
          <linearGradient id="catalogue-icon-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ed2526" />
            <stop offset="24%" stopColor="#ed7c19" />
            <stop offset="48%" stopColor="#e5c928" />
            <stop offset="68%" stopColor="#219448" />
            <stop offset="84%" stopColor="#0e6ba8" />
            <stop offset="100%" stopColor="#793daa" />
          </linearGradient>
        </defs>
      </svg>
      {/* Catalogue heading */}
      <div className="mb-8">
        <div className="mb-3 inline-flex items-center gap-2.5">
          <span className="h-px w-6 bg-[#0E6BA8]" />
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">
            The Ocean Trims Collection
          </span>
        </div>
        <h1 className="font-[var(--font-sans)] text-[clamp(1.8rem,4.5vw,3.4rem)] font-bold leading-[1.08] tracking-tight text-slate-950">
          {category === 'All accessories' ? (
            <>Finishing touches.{' '}<span className="font-serif font-normal italic tracking-normal text-[#0E6BA8]">A lasting identity.</span></>
          ) : category}
        </h1>
        <div className="relative mt-4 max-w-xl">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <Input
            value={query}
            onChange={event => {
              const value = event.target.value;
              setQuery(value);
              setCategory('All accessories');
              setShowAllProducts(Boolean(value.trim()));
              setActiveSuggestion(-1);
            }}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            onKeyDown={event => {
              if (event.key === 'ArrowDown' && suggestions.length) {
                event.preventDefault();
                setActiveSuggestion(index => Math.min(index + 1, suggestions.length - 1));
              } else if (event.key === 'ArrowUp' && suggestions.length) {
                event.preventDefault();
                setActiveSuggestion(index => Math.max(index - 1, 0));
              } else if (event.key === 'Enter' && activeSuggestion >= 0 && suggestions[activeSuggestion]) {
                event.preventDefault();
                selectSuggestion(suggestions[activeSuggestion]);
              } else if (event.key === 'Escape') {
                setSearchFocused(false);
                setActiveSuggestion(-1);
              }
            }}
            role="combobox"
            aria-label="Search products by name, code, category, or material"
            aria-autocomplete="list"
            aria-expanded={searchFocused && Boolean(searchTerm)}
            aria-controls="catalogue-search-suggestions"
            aria-activedescendant={activeSuggestion >= 0 ? `product-suggestion-${suggestions[activeSuggestion]?.id}` : undefined}
            placeholder="Search products, codes, categories or materials"
            className="rounded-xl border-slate-200 bg-white/90 py-3 pl-11 pr-11 shadow-sm"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear product search"
              onClick={() => {
                setQuery('');
                setCategory('All accessories');
                setShowAllProducts(false);
                setActiveSuggestion(-1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
          {searchFocused && searchTerm && (
            <div id="catalogue-search-suggestions" role="listbox" className="absolute inset-x-0 top-full z-20 mt-2 max-h-72 overflow-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10">
              {suggestions.length ? suggestions.map((product, index) => (
                <button
                  id={`product-suggestion-${product.id}`}
                  key={product.id}
                  type="button"
                  role="option"
                  aria-selected={activeSuggestion === index}
                  onMouseDown={event => event.preventDefault()}
                  onMouseEnter={() => setActiveSuggestion(index)}
                  onClick={() => selectSuggestion(product)}
                  className={`flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left transition ${activeSuggestion === index ? 'bg-[#EAF4FB]' : 'hover:bg-slate-50'}`}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-800">{product.name}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-slate-500">{product.category || 'Accessories'}{product.material ? ` · ${product.material}` : ''}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-[#0E6BA8]">{compactProductCode(product.code)}</span>
                </button>
              )) : (
                <p role="status" className="px-3 py-3 text-xs text-slate-500">No matching products in the catalogue.</p>
              )}
            </div>
          )}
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
          {showCategoryOverview ? (
            <section aria-labelledby="browse-categories" className="mb-8">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">Explore the range</p>
                  <h2 id="browse-categories" className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Browse by category</h2>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categoryItems.map(([name, count], index) => {
                  const Icon = getCategoryIcon(name);
                  return (
                    <Link
                      key={name}
                      href={`/productscategory?category=${encodeURIComponent(name)}`}
                      className={`group flex min-h-36 flex-col items-start justify-between rounded-2xl border border-white/80 p-5 text-left shadow-sm shadow-slate-400/5 transition duration-200 hover:-translate-y-0.5 hover:border-white hover:shadow-md ${getCategoryTone(name, index)}`}
                    >
                      <span className="flex w-full items-center justify-between">
                        <span className="flex size-12 items-center justify-center rounded-xl bg-white/75 text-[#0E6BA8] shadow-sm ring-1 ring-white/80">
                          <Icon size={25} stroke="url(#catalogue-icon-gradient)" strokeWidth={1.8} aria-hidden="true" />
                        </span>
                        <ArrowRight size={17} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#0E6BA8]" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-slate-800">{name}</span>
                        <span className="mt-1 block text-xs text-slate-500">{count} {count === 1 ? 'product' : 'products'}</span>
                      </span>
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setShowAllProducts(true);
                  }}
                  className="group flex min-h-36 flex-col items-start justify-between rounded-2xl border border-white/80 bg-gradient-to-br from-[#DCEBFF] to-[#EDE4FF] p-5 text-left shadow-sm shadow-slate-400/5 transition duration-200 hover:-translate-y-0.5 hover:border-white hover:shadow-md"
                >
                  <span className="flex w-full items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-white/75 shadow-sm ring-1 ring-white/80">
                      <Package size={25} stroke="url(#catalogue-icon-gradient)" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <ArrowRight size={17} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#0E6BA8]" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">View all products</span>
                    <span className="mt-1 block text-xs text-slate-500">{products.length} products across all categories</span>
                  </span>
                </button>
              </div>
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
                    onClick={() => {
                      setQuery('');
                      setCategory(item);
                      setShowAllProducts(item === 'All accessories');
                    }}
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
            {(category !== 'All accessories' || showAllProducts) && (
              <button
                type="button"
                onClick={() => {
                  setCategory('All accessories');
                  setQuery('');
                  setShowAllProducts(false);
                }}
                className="font-semibold text-[#0E6BA8] hover:underline"
              >
                Browse categories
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
                  <ProductImageGallery product={product} />
                  <div className="flex flex-1 flex-col px-1 pt-4">
                    <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-stone-500">
                      <span className="truncate">{product.category || 'The collection'}</span>
                      <span className="shrink-0 font-mono font-semibold text-[#0E6BA8]">{compactProductCode(product.code)}</span>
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
                  setShowAllProducts(false);
                }}
                className="mt-4 text-xs font-semibold text-[#0E6BA8] hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}
            </>
          )}
        </>
      )}

      {selected && (
        <Modal title={selected.name} subtitle={selected.category || 'THE COLLECTION'} onClose={() => setSelected(null)}>
          <div className="space-y-6">
            <ProductImageGallery product={selected} detail />

            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-widest text-stone-500">Product Code</p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#0E6BA8]">{compactProductCode(selected.code)}</p>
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
              <Button type="button" variant="secondary" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
