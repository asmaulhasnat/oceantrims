import Link from 'next/link';
import { FiArrowLeft, FiArrowRight, FiCheck, FiSearch, FiTruck, FiPackage } from 'react-icons/fi';

export const dynamic = 'force-dynamic';

const PROCESS = [
  {
    number: '01',
    icon: FiSearch,
    title: 'Source',
    description: 'Find the right buttons, zippers and trims for your product.',
  },
  {
    number: '02',
    icon: FiCheck,
    title: 'Review',
    description: 'Review materials, finishes and samples before production.',
  },
  {
    number: '03',
    icon: FiPackage,
    title: 'Prepare',
    description: 'Confirm specifications and prepare your order for shipment.',
  },
  {
    number: '04',
    icon: FiTruck,
    title: 'Deliver',
    description: 'Coordinate delivery from our China sourcing network to your factory.',
  },
];

const DETAILS = [
  { label: 'Product focus', value: 'Garment accessories' },
  { label: 'Sourcing', value: 'China to your factory' },
  { label: 'Core range', value: 'Buttons, zippers & trims' },
  { label: 'Support', value: 'Samples and order guidance' },
];

export default function AboutPage() {
  return (
    <main className="relative flex-1 overflow-hidden bg-gradient-to-br from-[#FBE7F1] via-[#EEF1FB] to-[#D9E8FD] text-slate-700">
        <div className="pointer-events-none absolute -left-28 top-32 size-80 rounded-full bg-gradient-to-br from-white/70 to-[#F9D3E6]/50" />
        <div className="pointer-events-none absolute -right-28 bottom-16 size-96 rounded-full bg-gradient-to-br from-white/70 to-[#D9E8FD]/40" />

        <div className="relative mx-auto max-w-6xl px-6 py-10 sm:px-10 sm:py-14">
          <div className="mx-auto max-w-3xl text-center">
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition-colors hover:text-[#0E6BA8]">
              <FiArrowLeft size={14} aria-hidden="true" /> Back to Home
            </Link>
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0E6BA8]">
              Ocean Trims · Garment Accessories
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-800 sm:text-5xl">
              About Ocean Trims
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Sourcing from China. Delivering the details your garment production needs.
            </p>
          </div>

          <section aria-labelledby="who-we-are" className="mt-12 grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">Who we are</p>
              <h2 id="who-we-are" className="mt-2 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                The right details, with a dependable path to your factory.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600">
                Ocean Trims supplies garment accessories for apparel manufacturers and sourcing teams. We help you find buttons, zippers, snaps, rivets and finishing details that fit your product and production needs, then coordinate sourcing and delivery from China to your factory.
              </p>
              <Link href="/productscategory" className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0E6BA8] to-[#219448] px-5 py-3 text-xs font-semibold text-white shadow-md shadow-[#0E6BA8]/15 transition hover:-translate-y-0.5">
                Explore the collection <FiArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:gap-4">
              {DETAILS.map((detail) => (
                <div key={detail.label} className="rounded-2xl border border-white/80 bg-white/55 p-4 shadow-sm shadow-slate-400/5 backdrop-blur sm:p-5">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">{detail.label}</dt>
                  <dd className="mt-2 text-sm font-semibold text-slate-800 sm:text-base">{detail.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="how-we-work" className="mt-14 sm:mt-16">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">A clear process</p>
                <h2 id="how-we-work" className="mt-1 text-2xl font-bold tracking-tight text-slate-800">How we work</h2>
              </div>
              <p className="max-w-md text-xs leading-5 text-slate-500">From the first product discussion through order preparation and delivery.</p>
            </div>

            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS.map(({ number, icon: Icon, title, description }) => (
                <li key={number} className="rounded-2xl border border-white/80 bg-white/55 p-5 shadow-sm shadow-slate-400/5 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/75">
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0E6BA8]/10 via-[#219448]/10 to-[#793daa]/10 text-[#0E6BA8]">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <span className="text-[10px] font-semibold tracking-[0.15em] text-slate-400">{number}</span>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-slate-800">{title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600">{description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-10 flex flex-col items-center justify-between gap-5 rounded-3xl border border-white/80 bg-white/55 px-6 py-7 text-center shadow-sm shadow-slate-400/5 backdrop-blur sm:flex-row sm:px-9 sm:text-left">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Need a quote or product guidance?</h2>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">Tell us what your production needs and our team can help with the next step.</p>
            </div>
            <Link href="/contact" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#793daa] to-[#ed2526] px-5 py-3 text-xs font-semibold text-white shadow-md shadow-[#793daa]/15 transition hover:-translate-y-0.5">
              Contact our team <FiArrowRight size={15} aria-hidden="true" />
            </Link>
          </section>
        </div>
    </main>
  );
}
