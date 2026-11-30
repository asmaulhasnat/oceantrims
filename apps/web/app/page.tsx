import Link from 'next/link';
import { PublicHeader } from '../components/public-header';

const heroCards = [
  {
    category: 'Buttons',
    title: 'Brass Quality Button',
    image: '/images/products/metal-brass-quality-button.jpg',
    href: '/products?category=Brass+Buttons+%26+Fasteners',
  },
  {
    category: 'Rivets',
    title: 'Cap & Denim Rivets',
    image: '/images/products/metal-captype-rivets.jpg',
    href: '/products?category=Brass+Buttons+%26+Fasteners',
  },
  {
    category: 'Hardware',
    title: 'Alloy Four-Hole & Pullers',
    image: '/images/products/metal-four-hole-alloy-button.jpg',
    href: '/products?category=Metal+Alloy+Hardware',
  },
  {
    category: 'Zippers',
    title: 'Brushed Brass & YG Zippers',
    image: '/images/products/metalzipper-06.jpg',
    href: '/products?category=Metal+Zippers',
  },
];

export default function HomePage() {
  return (
    <>
      <PublicHeader />
      <main>
        {/* HERO SECTION: TWO COLUMNS (ABOUT COMPANY + FEATURED PRODUCTS) */}
        <section className="relative border-b border-slate-200/80 bg-white text-slate-900">
          <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
            {/* LEFT COLUMN: ABOUT THE COMPANY */}
            <div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-12 lg:col-span-6 lg:py-14 lg:pr-14">
              <div className="mb-4 inline-flex items-center gap-2.5">
                <span className="h-px w-6 bg-[#C5892F]" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B4771F]">
                  About Ocean Trims &bull; Export Garment Accessories
                </span>
              </div>

              <h1 className="mb-5 font-[var(--font-display)] text-4xl font-semibold leading-[1.06] tracking-tight text-slate-950 sm:text-5xl xl:text-[3.35rem]">
                Small details.<br />
                Lasting{' '}
                <span className="font-serif font-normal italic tracking-normal text-[#B4771F]">
                  impressions.
                </span>
              </h1>

              <p className="mb-4 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                Ocean Trims is a dedicated manufacturer and export partner for precision-crafted buttons, denim rivets, metal &amp; Vislon zippers, and custom alloy hardware.
              </p>
              <p className="mb-7 max-w-lg text-sm leading-relaxed text-slate-500">
                Trusted by global apparel brands and buying houses for consistent plating, nickel-free safety, and rapid custom sample development.
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                >
                  Explore catalog
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
                <Link
                  href="/contact?topic=sample-kit"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-3.5 text-sm font-medium text-slate-800 transition-colors duration-200 hover:border-[#C5892F] hover:text-[#B4771F]"
                >
                  Request sample kit
                </Link>
              </div>

              <div className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-slate-200 pt-7">
                <div>
                  <p className="font-[var(--font-display)] text-2xl font-bold text-slate-950">37+</p>
                  <p className="mt-0.5 text-xs text-slate-500">Trim Styles</p>
                </div>
                <div>
                  <p className="font-[var(--font-display)] text-2xl font-bold text-slate-950">OEKO-TEX</p>
                  <p className="mt-0.5 text-xs text-slate-500">Export Compliant</p>
                </div>
                <div>
                  <p className="font-[var(--font-display)] text-2xl font-bold text-slate-950">7–10 Days</p>
                  <p className="mt-0.5 text-xs text-slate-500">Custom Samples</p>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: CURATED PRODUCTS */}
            <div className="flex flex-col justify-center border-t border-stone-200/80 bg-[#F4F1EA] px-6 py-10 sm:px-10 sm:py-12 lg:col-span-6 lg:border-l lg:border-t-0 lg:px-12 lg:py-12 xl:px-14">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-700">
                  01 / Featured Products
                </span>
                <Link href="/products" className="text-xs font-semibold text-[#B4771F] transition-colors hover:text-slate-900">
                  View all &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                {heroCards.map(card => (
                  <Link
                    key={card.title}
                    href={card.href}
                    className="group flex flex-col rounded-xl border border-black/5 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#C5892F]/35 hover:shadow-md"
                  >
                    <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-[#F7F6F3] p-4">
                      <img
                        src={card.image}
                        alt={card.title}
                        className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-3.5 flex items-end justify-between px-1">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#B4771F]">{card.category}</p>
                        <h2 className="mt-0.5 text-sm font-semibold text-slate-900">{card.title}</h2>
                      </div>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5F3EF] text-xs text-stone-500 transition-all duration-200 group-hover:bg-[#C5892F] group-hover:text-white">
                        &#8599;
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 02: TRIM CATEGORIES */}
        <section id="categories" className="border-b border-slate-200/80 bg-white py-14 text-slate-900 lg:py-20">
          <div className="mx-auto max-w-7xl px-6 sm:px-10">
            <div className="mb-12 flex flex-col justify-between gap-6 lg:mb-16 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2.5">
                  <span className="h-px w-6 bg-[#C5892F]" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B4771F]">
                    02 / Trim Categories
                  </span>
                </div>
                <h2 className="font-[var(--font-display)] text-3xl font-semibold leading-[1.12] tracking-tight text-slate-950 sm:text-4xl lg:text-[2.75rem]">
                  Your next{' '}
                  <span className="font-serif font-normal italic tracking-normal text-[#B4771F]">detail</span>{' '}
                  starts here.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base lg:text-right">
                From heavy-duty denim hardware to delicate shirting finishes, explore export-ready trims built to global compliance standards.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Link
                href="/products?category=Brass+Buttons+%26+Fasteners"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#FAF9F7] p-6 transition-all duration-300 hover:border-stone-300 hover:bg-white hover:shadow-md sm:p-7"
              >
                <div>
                  <div className="mb-6 flex items-center justify-between">
                    <span className="inline-flex items-center rounded-md border border-stone-200/80 bg-[#F5F3EF] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-stone-600">
                      12+ Styles
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 transition-colors group-hover:border-[#C5892F] group-hover:text-[#B4771F]">
                      &#8599;
                    </span>
                  </div>
                  <h3 className="mb-2 font-[var(--font-display)] text-xl font-semibold text-slate-950">
                    Brass Buttons &amp; Fasteners
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    Tack jeans buttons, spring &amp; prong snaps, cap rivets, and eyelets engineered for denim and outerwear.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200/70 pt-5 text-xs text-stone-500">
                  <span>Antique Brass</span>
                  <span className="text-stone-300">&bull;</span>
                  <span>Eye-Hole</span>
                  <span className="text-stone-300">&bull;</span>
                  <span>Nickel-Free</span>
                </div>
              </Link>

              <Link
                href="/products?category=Metal+Zippers"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#FAF9F7] p-6 transition-all duration-300 hover:border-stone-300 hover:bg-white hover:shadow-md sm:p-7"
              >
                <div>
                  <div className="mb-6 flex items-center justify-between">
                    <span className="inline-flex items-center rounded-md border border-stone-200/80 bg-[#F5F3EF] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-stone-600">
                      13+ Styles
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 transition-colors group-hover:border-[#C5892F] group-hover:text-[#B4771F]">
                      &#8599;
                    </span>
                  </div>
                  <h3 className="mb-2 font-[var(--font-display)] text-xl font-semibold text-slate-950">
                    Metal &amp; Vislon Zippers
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    Smooth-glide #3 to #5 brass teeth, YG stone-wash zippers, and open-end Vislon closures with custom pullers.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200/70 pt-5 text-xs text-stone-500">
                  <span>Brushed Brass</span>
                  <span className="text-stone-300">&bull;</span>
                  <span>Two-Way Open</span>
                  <span className="text-stone-300">&bull;</span>
                  <span>Auto-Lock</span>
                </div>
              </Link>

              <Link
                href="/products?category=Metal+Alloy+Hardware"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#FAF9F7] p-6 transition-all duration-300 hover:border-stone-300 hover:bg-white hover:shadow-md sm:p-7"
              >
                <div>
                  <div className="mb-6 flex items-center justify-between">
                    <span className="inline-flex items-center rounded-md border border-stone-200/80 bg-[#F5F3EF] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-stone-600">
                      12+ Styles
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 transition-colors group-hover:border-[#C5892F] group-hover:text-[#B4771F]">
                      &#8599;
                    </span>
                  </div>
                  <h3 className="mb-2 font-[var(--font-display)] text-xl font-semibold text-slate-950">
                    Alloy Hardware &amp; Badges
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    Die-cast zinc alloy buckles, D-rings, cord stoppers, suspender clips, and custom embossed brand plates.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200/70 pt-5 text-xs text-stone-500">
                  <span>Zinc Alloy</span>
                  <span className="text-stone-300">&bull;</span>
                  <span>Electroplated</span>
                  <span className="text-stone-300">&bull;</span>
                  <span>Custom Mold</span>
                </div>
              </Link>
            </div>

            {/* BESPOKE MANUFACTURING BANNER */}
            <div className="mt-10 flex flex-col justify-between gap-6 rounded-2xl border border-[#C5892F]/25 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-6 py-8 shadow-md sm:px-10 sm:py-10 md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C5892F]">
                  Bespoke Manufacturing
                </p>
                <h3 className="font-[var(--font-display)] text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  Need a custom mold, plating finish, or embossed brand logo?
                </h3>
                <p className="mt-1.5 text-sm text-slate-300">
                  We produce custom sample cards in 7–10 business days with full OEKO-TEX® compliance.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  href="/contact?topic=sample-kit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C5892F] px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d6993e]"
                >
                  Request sample kit
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-[#FAF9F7] px-6 py-8 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>OCEAN TRIMS — Export-grade garment accessories.</span>
          <div className="flex items-center gap-6">
            <Link href="/products" className="hover:text-slate-900">Collection</Link>
            <Link href="/contact" className="hover:text-slate-900">Contact Us</Link>
            <Link href="/login" className="hover:text-slate-900">Staff portal</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
