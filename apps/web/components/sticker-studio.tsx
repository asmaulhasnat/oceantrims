'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Check, Package, Printer, Search, ArrowLeft } from 'lucide-react';
import type { Product } from '../lib/types';
import { getSheetLayout, labelSizes, paginateLabels } from '../lib/sticker-layout.mjs';
import { Button, Field, Feedback, Input, SectionHeading, Select } from './ui';

function splitStickerName(name: string): { main: string; detail: string | null } {
  const match = name.match(/^(.*?)\s*(\([^()]+\))\s*$/);
  if (!match || !match[1].trim()) return { main: name, detail: null };
  return { main: match[1].trim(), detail: match[2].trim() };
}

export function StickerStudio({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const requested = params.get('product');
  const [selected, setSelected] = useState<string[]>(() => requested ? products.filter(p => p.id === requested).map(p => p.id) : products.map(p => p.id));
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [query, setQuery] = useState('');
  const [sizeKey, setSizeKey] = useState('40x20');
  const [paper, setPaper] = useState('a4');
  const [showName, setShowName] = useState(true);
  const [showMaterial, setShowMaterial] = useState(false);
  useEffect(() => { if (requested) setSelected(products.filter(p => p.id === requested).map(p => p.id)); }, [requested, products]);
  const size = labelSizes.find(item => item.key === sizeKey)!;
  const layout = getSheetLayout(size.width, size.height, paper);
  const filtered = products.filter(p => `${p.name} ${p.code}`.toLowerCase().includes(query.toLowerCase()));
  const chosen = products.filter(p => selected.includes(p.id));
  const total = chosen.reduce((sum, product) => sum + (quantities[product.id] || 1), 0);
  const labels = total > 500 ? [] : chosen.flatMap(product => Array.from({ length: quantities[product.id] || 1 }, () => product));
  const pages = paginateLabels(labels, layout.perPage);
  const toggle = (id: string) => setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);

  return <div data-sticker-studio>
    <div className="print:hidden"><SectionHeading eyebrow="SAMPLE ROOM / STICKER STUDIO" title="A place for every little detail." description="Clear, compact product-code labels for jars, pots and sample boxes. Select the products, choose a size, then print at actual size." action={<Button disabled={!labels.length} onClick={() => window.print()}><Printer size={15} />Print {total || ''} {total === 1 ? 'sticker' : 'stickers'}</Button>} /></div>
    <div className="mb-8 grid gap-5 border-y border-line py-5 sm:grid-cols-2 xl:grid-cols-4 print:hidden">
      <Field label="Sticker size"><Select value={sizeKey} onChange={event => setSizeKey(event.target.value)}>{labelSizes.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</Select></Field>
      <Field label="Paper / printer"><Select value={paper} onChange={event => setPaper(event.target.value)}><option value="a4">A4 sheet · 10 mm margins</option><option value="roll">Label roll · one sticker per page</option></Select></Field>
      <div className="space-y-3 py-2"><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={showName} onChange={event => setShowName(event.target.checked)} className="size-4 accent-ink" />Include product name</label><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={showMaterial} onChange={event => setShowMaterial(event.target.checked)} className="size-4 accent-ink" />Include material</label></div>
      <div className="flex items-center gap-3 text-[11px] leading-6 text-muted"><Check size={17} className="shrink-0 text-brand-teal" /><p>Print scale: <strong className="text-ink">100% / actual size.</strong><br />Turn off browser headers and footers.</p></div>
    </div>
    {total > 500 && <div className="mb-6 print:hidden"><Feedback message="Choose up to 500 stickers per print job. Reduce the quantities to continue." error /></div>}
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(360px,1fr)_minmax(0,1.15fr)] print:block">
      <section className="print:hidden">
        <div className="mb-5 flex items-center justify-between"><h2 className="font-[var(--font-display)] text-xl font-semibold tracking-tight">Choose your details</h2><span className="text-[11px] font-medium text-muted">{selected.length} selected</span></div>
        <div className="relative mb-4"><Search size={15} className="absolute left-3 top-3.5 text-muted" /><Input className="pl-10" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a name or product code…" aria-label="Search sticker products" /></div>
        <div className="mb-4 flex justify-between text-xs"><button type="button" onClick={() => setSelected(current => [...new Set([...current, ...filtered.map(p => p.id)])])} className="font-medium text-brand-teal hover:underline">Select all in view</button><button type="button" onClick={() => setSelected([])} className="text-muted hover:text-ink">Clear selection</button></div>
        <div className="max-h-145 overflow-y-auto border-y border-line divide-y divide-line">
          {filtered.map(product => {
            const isChecked = selected.includes(product.id);
            return (
              <div
                key={product.id}
                className={`flex items-center gap-3 px-2.5 py-3.5 transition-colors ${
                  isChecked ? 'bg-[#F0F7FC]/70' : 'hover:bg-sage/40'
                }`}
              >
                <input
                  type="checkbox"
                  aria-label={`Select ${product.name}`}
                  checked={isChecked}
                  onChange={() => toggle(product.id)}
                  className="size-4.5 shrink-0 cursor-pointer accent-[#0E6BA8]"
                />
                <label className="min-w-0 flex-1 cursor-pointer select-none" onClick={() => toggle(product.id)}>
                  <span className="block text-[13px] font-medium leading-snug text-ink">{product.name}</span>
                  <span className="mt-1 inline-block rounded-sm bg-sage px-1.5 py-0.5 font-mono text-[11px] font-semibold text-brand-teal">
                    {product.code}
                  </span>
                </label>
                <div className="w-18 shrink-0">
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    step={1}
                    value={quantities[product.id] || 1}
                    onChange={event => {
                      const value = Number(event.target.value);
                      setQuantities(current => ({
                        ...current,
                        [product.id]: Math.max(1, Math.min(100, Number.isFinite(value) ? Math.floor(value) : 1)),
                      }));
                    }}
                    aria-label={`Copies of ${product.code}`}
                    className="!w-18 px-2 py-2 text-center text-xs font-semibold"
                  />
                </div>
              </div>
            );
          })}
          {!filtered.length && <p className="py-10 text-sm text-muted">No products match this search.</p>}
        </div>
        <Link href="/admin/products" className="mt-5 inline-flex items-center gap-2 text-xs text-muted hover:text-ink"><ArrowLeft size={13} />Back to product library</Link>
      </section>
      <section className="min-w-0 border border-line bg-white/60 p-5 md:p-6 print:border-0 print:bg-white print:p-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden"><div><p className="text-[9px] tracking-[.16em] text-muted">PRINT PREVIEW</p><h2 className="mt-2 font-[var(--font-display)] text-xl font-semibold tracking-tight">Small label. Clear identity.</h2></div><span className="border border-line bg-white px-3 py-2 font-mono text-[10px]">{size.width} × {size.height} mm</span></div>
        <p className="mb-5 text-[10px] text-muted print:hidden">{total} stickers · {pages.length} {pages.length === 1 ? 'page' : 'pages'}{paper === 'a4' ? ` · up to ${layout.perPage} per A4 sheet` : ' · one sticker per roll page'}</p>
        <div className="overflow-x-auto print:overflow-visible">
          {pages.map((page, pageIndex) => <div key={pageIndex} className="sticker-sheet mb-6 grid bg-white last:mb-0 print:mb-0" style={{ gridTemplateColumns: `repeat(${layout.columns}, ${size.width}mm)`, gap: `${layout.gap}mm`, width: `${layout.sheetWidth}mm` }}>
            {page.map((product, index) => {
              const { main, detail } = splitStickerName(product.name);
              return (
              <article className="product-sticker flex flex-col justify-center overflow-hidden border border-dashed border-ink/40 bg-white text-center text-black print:border-solid print:border-black" key={`${product.id}-${index}`} style={{ width: `${size.width}mm`, height: `${size.height}mm`, padding: size.height === 15 ? '1mm 1.5mm' : '1.5mm 2mm' }}>
                <p className="font-sans font-bold tracking-[.14em]" style={{ fontSize: '5.5pt', lineHeight: 1.15 }}>OCEAN TRIMS</p>
                <p className="whitespace-nowrap font-mono font-bold" style={{ margin: size.height === 15 ? '0.4mm 0' : '0.7mm 0', fontSize: `${Math.min(size.width === 30 ? 7 : 9, (size.width - 4) * 2.8346 / (product.code.length * .62))}pt`, lineHeight: 1.2 }}>{product.code}</p>
                {showName && (
                  detail ? (
                    <div className="font-sans" style={{ lineHeight: 1.15 }}>
                      <p className="truncate" style={{ fontSize: size.height === 15 ? '5.5pt' : '6.5pt' }}>{main}</p>
                      <p className="truncate whitespace-nowrap" style={{ fontSize: size.height === 15 ? '4.8pt' : '5.6pt' }}>{detail}</p>
                    </div>
                  ) : (
                    <p className="line-clamp-2 font-sans" style={{ fontSize: size.height === 15 ? '5.5pt' : '6.5pt', lineHeight: 1.15 }}>{main}</p>
                  )
                )}
                {showMaterial && product.material && <p className="mt-0.5 truncate font-sans" style={{ fontSize: '5pt', lineHeight: 1.1 }}>{product.material}</p>}
              </article>
              );
            })}
          </div>)}
        </div>
        {!labels.length && <div className="flex min-h-60 flex-col items-center justify-center text-center print:hidden"><Package size={28} strokeWidth={1} className="mb-4 text-muted" /><p className="max-w-xs text-sm leading-7 text-muted">{total > 500 ? 'Reduce the quantity to preview your labels.' : 'Select a product to lay out its stickers here.'}</p></div>}
        <p className="mt-6 border-t border-line pt-4 text-[10px] leading-6 text-muted print:hidden">Black text on white keeps small codes easy to read. A4 mode uses a 2 mm cutting gap; roll mode uses the exact selected label size. Check your printer’s supported label stock.</p>
      </section>
    </div>
    <style media="print">{`
      @page { size: ${paper === 'a4' ? 'A4' : `${size.width}mm ${size.height}mm`}; margin: ${paper === 'a4' ? '10mm' : '0'}; }
      html, body { margin: 0 !important; padding: 0 !important; background: white !important; }
      nextjs-portal { display: none !important; }
      .sticker-sheet { break-after: page; break-inside: avoid; }
      .sticker-sheet:last-child { break-after: auto; }
      .product-sticker { break-inside: avoid; box-sizing: border-box; border-width: 0.2mm; }
    `}</style>
  </div>;
}
