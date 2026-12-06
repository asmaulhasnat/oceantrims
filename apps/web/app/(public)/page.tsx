import Link from 'next/link';
import { BookOpen, Building2 } from 'lucide-react';
import { FiArrowRight } from 'react-icons/fi';
import { getPublicSiteContent } from '../../lib/site-content';

export const dynamic = 'force-dynamic';

const HOME_CARDS = [
  { icon: Building2, title: 'About Us', desc: 'Who we are and how we work', href: '/about' },
  { icon: BookOpen, title: 'Product Catalogue', desc: 'Browse our full range', href: '/productscategory' },
];

export default async function HomePage() {
  const site = await getPublicSiteContent();
  const { hero } = site;

  return (
    <main className="relative flex-1 overflow-hidden bg-gradient-to-br from-[#FBE7F1] via-[#EEF1FB] to-[#D9E8FD] text-slate-700">
        <svg aria-hidden="true" className="pointer-events-none absolute size-0 overflow-hidden">
          <defs>
            <linearGradient id="ocean-icon-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ed2526" />
              <stop offset="24%" stopColor="#ed7c19" />
              <stop offset="48%" stopColor="#e5c928" />
              <stop offset="68%" stopColor="#219448" />
              <stop offset="84%" stopColor="#0e6ba8" />
              <stop offset="100%" stopColor="#793daa" />
            </linearGradient>
          </defs>
        </svg>
        <div className="pointer-events-none absolute -left-16 top-10 h-56 w-56 rounded-full bg-gradient-to-br from-white to-[#F9D3E6]/70" />
        <div className="pointer-events-none absolute right-28 top-20 h-20 w-20 rounded-full bg-gradient-to-br from-white to-[#E8D8F5]/80" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-gradient-to-br from-white to-[#F9D3E6]/70" />
        <div className="pointer-events-none absolute -bottom-10 left-10 h-40 w-40 rounded-full bg-[#DDF8EC]/60 blur-2xl" />

        <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 py-16 text-center sm:py-24">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">
            {hero.eyebrow}
          </p>
          <h1 className="w-full font-[var(--font-sans)] text-[clamp(2.25rem,7.6vw,5rem)] font-bold leading-[1.05] tracking-tight text-slate-700">
            {hero.titleLine1}
            <br />
            {hero.titleLine2Prefix}{' '}
            <span className="font-serif font-normal italic tracking-normal text-[#0E6BA8]">
              {hero.titleHighlight}
            </span>
          </h1>
          <p className="mt-5 w-full max-w-none text-base leading-relaxed text-slate-600 sm:text-lg">
            {hero.leadText}
          </p>

          <div className="mt-12 grid w-full max-w-2xl grid-cols-1 gap-8 sm:grid-cols-2">
            {HOME_CARDS.map(({ icon: Icon, ...card }) => (
              <Link
                key={card.title}
                href={card.href}
                className="group flex flex-col items-center rounded-3xl border border-white/70 bg-white/50 px-8 py-10 shadow-lg shadow-slate-400/10 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/75 hover:shadow-xl"
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-white/80 shadow-sm ring-1 ring-white" aria-hidden="true">
                  <Icon size={32} stroke="url(#ocean-icon-gradient)" strokeWidth={1.8} />
                </span>
                <h2 className="mt-5 font-[var(--font-display)] text-xl font-bold text-slate-700">{card.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{card.desc}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-700 transition-colors group-hover:text-[#0E6BA8]">
                  Enter
                  <FiArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" size={15} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
    </main>
  );
}
