import type { Metadata } from 'next';
import { PublicCatalogue } from '../../../components/public-catalogue';
import type { Product } from '../../../lib/types';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}): Promise<Metadata> {
  const { category } = await searchParams;
  return { title: category || 'Product Catalogue' };
}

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
      <main className="flex-1 bg-[#FAF9F7]">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 md:px-12 md:py-9">

          {unavailable ? (
            <>
              <div className="mb-10">
                <div className="mb-3 inline-flex items-center gap-2.5">
                  <span className="h-px w-6 bg-[#0E6BA8]" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">
                    The Ocean Trims Collection
                  </span>
                </div>
                <h1 className="font-[var(--font-sans)] text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 md:text-5xl">
                  Finishing touches.<br />
                  <span className="font-serif font-normal italic tracking-normal text-[#0E6BA8]">A lasting identity.</span>
                </h1>
              </div>
              <section className="border-y border-slate-200 py-16">
                <h2 className="font-[var(--font-display)] text-2xl font-semibold text-slate-950">
                  Our catalogue is temporarily unavailable.
                </h2>
                <p className="mt-3 text-sm text-slate-600">Please try again shortly to explore our products.</p>
              </section>
            </>
          ) : (
            <PublicCatalogue key={category || 'all'} products={products} initialCategory={category} />
          )}

        </div>
      </main>
  );
}
