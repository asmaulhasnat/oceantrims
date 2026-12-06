import Link from 'next/link';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import { BadgeCheck, Package, PackageCheck, Search, Truck, type LucideIcon } from 'lucide-react';
import { getPublicSiteContent } from '../../../lib/site-content';

export const dynamic = 'force-dynamic';

const PROCESS_ICONS: Record<string, LucideIcon> = {
  search: Search,
  check: BadgeCheck,
  package: PackageCheck,
  truck: Truck,
};

export default async function AboutPage() {
  const { aboutPage } = await getPublicSiteContent();
  return (
    <main className="relative flex-1 overflow-hidden bg-[#FAF9F7] text-slate-700">
        <svg aria-hidden="true" className="pointer-events-none absolute size-0 overflow-hidden">
          <defs>
            <linearGradient id="about-icon-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ed2526" />
              <stop offset="24%" stopColor="#ed7c19" />
              <stop offset="48%" stopColor="#e5c928" />
              <stop offset="68%" stopColor="#219448" />
              <stop offset="84%" stopColor="#0e6ba8" />
              <stop offset="100%" stopColor="#793daa" />
            </linearGradient>
          </defs>
        </svg>
        <div className="relative mx-auto max-w-6xl px-6 py-10 sm:px-10 sm:py-12">
          <div className="mx-auto max-w-3xl text-center">
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition-colors hover:text-[#0E6BA8]">
              <FiArrowLeft size={14} aria-hidden="true" /> Back to Home
            </Link>
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0E6BA8]">
              {aboutPage.eyebrow}
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-800 sm:text-5xl">
              {aboutPage.title}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              {aboutPage.subtitle}
            </p>
          </div>

          <section aria-labelledby="who-we-are" className="mt-12 grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">{aboutPage.storyEyebrow}</p>
              <h2 id="who-we-are" className="mt-2 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                {aboutPage.storyTitle}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600">
                {aboutPage.storyDescription}
              </p>
              <Link href="/productscategory" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0E6BA8] px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#0A5587]">
                Explore the collection <FiArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:gap-4">
              {aboutPage.details.map((detail) => (
                <div key={detail.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">{detail.label}</dt>
                  <dd className="mt-2 text-sm font-semibold text-slate-800 sm:text-base">{detail.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="how-we-work" className="mt-14 sm:mt-16">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">{aboutPage.processEyebrow}</p>
                <h2 id="how-we-work" className="mt-1 text-2xl font-bold tracking-tight text-slate-800">{aboutPage.processTitle}</h2>
              </div>
              <p className="max-w-md text-xs leading-5 text-slate-500">{aboutPage.processDescription}</p>
            </div>

            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {aboutPage.steps.map((step, index) => {
                const Icon = PROCESS_ICONS[step.icon] || Package;
                return <li key={step.id} className={`rounded-2xl border border-white/80 p-5 shadow-sm shadow-slate-400/5 transition hover:-translate-y-0.5 hover:shadow-md ${['bg-gradient-to-br from-[#FCE1EC] to-[#FFF0F5]', 'bg-gradient-to-br from-[#DCEBFF] to-[#EEF5FF]', 'bg-gradient-to-br from-[#DDF7E8] to-[#EFFBF4]', 'bg-gradient-to-br from-[#FFF1C7] to-[#FFF9E6]'][index % 4]}`}>
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-white/80 text-[#0E6BA8] shadow-sm ring-1 ring-white">
                      <Icon size={19} stroke="url(#about-icon-gradient)" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                  <span className="text-[10px] font-semibold tracking-[0.15em] text-slate-400">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                <h3 className="mt-4 text-sm font-bold text-slate-800">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">{step.description}</p>
              </li>;
              })}
            </ol>
          </section>

          <section className="mt-10 flex flex-col items-center justify-between gap-5 rounded-2xl border border-white/80 bg-gradient-to-r from-[#DCEBFF] to-[#EDE4FF] px-6 py-7 text-center shadow-sm shadow-slate-400/5 sm:flex-row sm:px-9 sm:text-left">
            <div>
              <h2 className="text-xl font-bold text-slate-800">{aboutPage.ctaTitle}</h2>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">{aboutPage.ctaDescription}</p>
            </div>
            <Link href={aboutPage.ctaHref} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#0E6BA8] px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#0A5587]">
              {aboutPage.ctaLabel} <FiArrowRight size={15} aria-hidden="true" />
            </Link>
          </section>
        </div>
    </main>
  );
}
