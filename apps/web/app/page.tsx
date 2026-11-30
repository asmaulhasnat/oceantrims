import { publicPath } from '../lib/public-path';
import Link from 'next/link';
import { Award, CheckCircle2, Globe2, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { PublicHeader } from '../components/public-header';
import { getPublicSiteContent } from '../lib/site-content';

export const dynamic = 'force-dynamic';

const ABOUT_PILLARS = [
  { icon: ShieldCheck, title: 'Nickel & Lead-Free', desc: 'Safe export-grade plating' },
  { icon: Sparkles, title: 'Custom Embossing', desc: 'Brand logos & molds' },
  { icon: Layers, title: 'Consistent QC', desc: 'Pull & colorfast tested' },
  { icon: Globe2, title: 'Global Supply', desc: 'Factories & buying houses' },
];

export default async function HomePage() {
  const site = await getPublicSiteContent();
  const { brand, hero, categoriesSection, bespokeBanner, footer } = site;

  return (
    <>
      <PublicHeader brand={brand} />
      <main>
        {/* HERO SECTION: TWO COLUMNS (ABOUT US + FEATURED PRODUCTS) */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white text-slate-900">
          <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#0E6BA8]/[0.05] blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
            {/* LEFT COLUMN: ABOUT US */}
            <div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-12 lg:col-span-6 lg:py-14 lg:pr-12">
              <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#0E6BA8]/20 bg-[#F0F7FC] px-3.5 py-1.5">
                <span className="size-1.5 rounded-full bg-[#0E6BA8]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0E6BA8]">
                  {hero.eyebrow}
                </span>
              </div>

              <h1 className="mb-4 font-[var(--font-display)] text-4xl font-bold leading-[1.05] tracking-tight text-slate-950 sm:text-5xl xl:text-[3.35rem]">
                {hero.titleLine1}
                <br />
                {hero.titleLine2Prefix}{' '}
                <span className="font-serif font-normal italic tracking-normal text-[#0E6BA8]">
                  {hero.titleHighlight}
                </span>
              </h1>

              <p className="mb-3 max-w-lg text-base leading-relaxed text-slate-700 sm:text-[17px]">
                {hero.leadText}
              </p>
              {hero.subText ? (
                <p className="mb-6 max-w-lg text-sm leading-relaxed text-slate-500">
                  {hero.subText}
                </p>
              ) : null}

              {/* ABOUT US CAPABILITY PILLARS */}
              <div className="mb-7 grid max-w-lg grid-cols-1 gap-2.5 sm:grid-cols-2">
                {ABOUT_PILLARS.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-[#FAF9F7] px-3.5 py-2.5 transition-colors hover:border-[#0E6BA8]/30 hover:bg-white"
                  >
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#E6F2FA] text-[#0E6BA8]">
                      <item.icon size={15} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                      <p className="text-[11px] text-slate-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  href={hero.primaryCtaHref || '/products'}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                >
                  {hero.primaryCtaLabel}
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
                <Link
                  href={hero.secondaryCtaHref || '/contact?topic=sample-kit'}
                  className="inline-flex items-center justify-center rounded-xl border border-[#0E6BA8]/30 bg-[#F0F7FC] px-6 py-3.5 text-sm font-semibold text-[#0E6BA8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0E6BA8] hover:bg-[#0E6BA8] hover:text-white"
                >
                  {hero.secondaryCtaLabel}
                </Link>
              </div>

              {hero.stats.length > 0 ? (
                <div className="mt-8 grid max-w-lg grid-cols-3 gap-3 border-t border-slate-200/80 pt-6">
                  {hero.stats.map((st, idx) => (
                    <div
                      key={`${st.label}-${idx}`}
                      className="rounded-xl border border-slate-200/70 bg-[#FAF9F7] px-3.5 py-3"
                    >
                      <p className="font-[var(--font-display)] text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                        {st.value}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-500">{st.label}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* RIGHT COLUMN: FEATURED PRODUCTS */}
            <div className="relative flex flex-col justify-center border-t border-stone-200/80 bg-gradient-to-br from-[#F6F3EC] to-[#EFEAE0] px-6 py-10 sm:px-10 sm:py-12 lg:col-span-6 lg:border-l lg:border-t-0 lg:px-12 lg:py-12 xl:px-14">
              <div className="mb-5 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-stone-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0E6BA8]" />
                  {hero.featuredEyebrow}
                </span>
                <Link
                  href="/products"
                  className="rounded-full border border-stone-300/80 bg-white/80 px-3 py-1 text-xs font-semibold text-[#0E6BA8] transition-colors hover:border-[#0E6BA8] hover:bg-white"
                >
                  {hero.featuredLinkLabel} &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                {hero.featuredCards.map((card, idx) => (
                  <Link
                    key={card.id || idx}
                    href={card.href || '/products'}
                    className="group flex flex-col rounded-2xl border border-black/5 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0E6BA8]/35 hover:shadow-lg"
                  >
                    <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[#F8F7F4] p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={publicPath(card.image)}
                        alt={card.title}
                        className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-3.5 flex items-end justify-between px-1">
                      <div className="min-w-0 pr-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#0E6BA8]">{card.category}</p>
                        <h2 className="mt-0.5 truncate text-sm font-semibold text-slate-900">{card.title}</h2>
                      </div>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5F3EF] text-xs text-stone-500 transition-all duration-200 group-hover:bg-[#0E6BA8] group-hover:text-white">
                        &#8599;
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* TRUST & MANUFACTURING STANDARDS BAR */}
        <section className="border-b border-slate-200/80 bg-[#FAF9F7] py-4">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 text-xs font-medium text-slate-600 sm:px-10">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={14} className="text-[#0E6BA8]" />
              Export-Grade Electroplating
            </span>
            <span className="inline-flex items-center gap-2">
              <Award size={14} className="text-[#0E6BA8]" />
              Custom Mold &amp; Embossed Logos
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={14} className="text-[#0E6BA8]" />
              Nickel-Free &amp; Wash-Tested
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles size={14} className="text-[#0E6BA8]" />
              7–10 Day Sample Card Dispatch
            </span>
          </div>
        </section>

        {/* SECTION 02: TRIM CATEGORIES */}
        <section id="categories" className="border-b border-slate-200/80 bg-white py-14 text-slate-900 lg:py-20">
          <div className="mx-auto max-w-7xl px-6 sm:px-10">
            <div className="mb-12 flex flex-col justify-between gap-6 lg:mb-14 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2.5">
                  <span className="h-px w-6 bg-[#0E6BA8]" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">
                    {categoriesSection.eyebrow}
                  </span>
                </div>
                <h2 className="font-[var(--font-display)] text-3xl font-bold leading-[1.12] tracking-tight text-slate-950 sm:text-4xl lg:text-[2.65rem]">
                  {categoriesSection.titlePrefix}{' '}
                  <span className="font-serif font-normal italic tracking-normal text-[#0E6BA8]">
                    {categoriesSection.titleHighlight}
                  </span>{' '}
                  {categoriesSection.titleSuffix}
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base lg:text-right">
                {categoriesSection.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {categoriesSection.items.map((item, idx) => (
                <Link
                  key={item.id || idx}
                  href={item.href || '/products'}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-[#FAF9F7] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#0E6BA8]/40 hover:bg-white hover:shadow-lg sm:p-7"
                >
                  <div>
                    <div className="mb-6 flex items-center justify-between">
                      <span className="inline-flex items-center rounded-full border border-[#0E6BA8]/20 bg-[#F0F7FC] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#0E6BA8]">
                        {item.badge}
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 transition-colors group-hover:border-[#0E6BA8] group-hover:bg-[#0E6BA8] group-hover:text-white">
                        &#8599;
                      </span>
                    </div>
                    <h3 className="mb-2 font-[var(--font-display)] text-xl font-bold text-slate-950">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600">{item.description}</p>
                  </div>
                  {item.tags.length > 0 ? (
                    <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200/70 pt-5">
                      {item.tags.map((tag, ti) => (
                        <span
                          key={`${tag}-${ti}`}
                          className="rounded-full border border-slate-200/80 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </Link>
              ))}
            </div>

            {/* BESPOKE MANUFACTURING BANNER */}
            <div className="relative mt-12 overflow-hidden rounded-2xl border border-[#0E6BA8]/30 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-6 py-8 shadow-md sm:px-10 sm:py-10">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#0E6BA8]/20 blur-3xl" />
              <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#38BDF8]">
                    {bespokeBanner.eyebrow}
                  </p>
                  <h3 className="font-[var(--font-display)] text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {bespokeBanner.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-300">{bespokeBanner.description}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-3">
                  <Link
                    href={bespokeBanner.ctaHref || '/contact?topic=sample-kit'}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E6BA8] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0A5587]"
                  >
                    {bespokeBanner.ctaLabel}
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-[#FAF9F7] px-6 py-8 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>{footer.copyrightText}</span>
          <div className="flex items-center gap-6">
            {footer.links.map((lk, idx) => (
              <Link key={`${lk.href}-${idx}`} href={lk.href} className="hover:text-slate-900">
                {lk.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
}
