import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { PublicHeader } from '../../components/public-header';
import { PublicCatalogue } from '../../components/public-catalogue';
import type { Product } from '../../lib/types';

export const metadata: Metadata = { title: 'Our Products' };
export const dynamic = 'force-dynamic';

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  let products: Product[] = [];
  let unavailable = false;
  try {
    const response = await fetch(`${process.env.API_URL || 'http://127.0.0.1:3001'}/api/products`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error('Catalogue unavailable');
    products = await response.json();
  } catch {
    unavailable = true;
  }

  return (
    <>
      <PublicHeader />
      <main className="bg-[#FAF9F7]">
        <div className="mx-auto max-w-7xl px-6 py-10 md:px-12 md:py-14">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-950">
            <ArrowLeft size={14} />Back to home
          </Link>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="mb-3 inline-flex items-center gap-2.5">
                <span className="h-px w-6 bg-[#C5892F]" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B4771F]">
                  The Ocean Trims Collection
                </span>
              </div>
              <h1 className="font-[var(--font-display)] text-4xl font-semibold leading-[1.08] tracking-tight text-slate-950 md:text-6xl">
                Finishing touches.<br />
                <span className="font-serif font-normal italic tracking-normal text-[#B4771F]">A lasting identity.</span>
              </h1>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-slate-600">
              Buttons, snaps, rivets, eyelets and zippers. Click any trim to inspect its code and specifications.
            </p>
          </div>

          {unavailable ? (
            <section className="border-y border-slate-200 py-16">
              <h2 className="font-[var(--font-display)] text-2xl font-semibold text-slate-950">
                Our catalogue is temporarily unavailable.
              </h2>
              <p className="mt-3 text-sm text-slate-600">Please try again shortly to explore our products.</p>
            </section>
          ) : (
            <PublicCatalogue products={products} initialCategory={category} />
          )}

          <footer className="mt-16 flex flex-wrap justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500">
            <span>OCEAN TRIMS</span>
            <span>Export-grade garment accessories.</span>
          </footer>
        </div>
      </main>
    </>
  );
}
