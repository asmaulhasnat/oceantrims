import Link from 'next/link';
import { BookOpen, Building2, Mail, Package, type LucideIcon } from 'lucide-react';
import { FiArrowRight } from 'react-icons/fi';
import { getPublicSiteContent } from '../../lib/site-content';

export const dynamic = 'force-dynamic';

const HOME_ICONS: Record<string, LucideIcon> = {
  about: Building2,
  catalogue: BookOpen,
  contact: Mail,
  package: Package,
};

export default async function HomePage() {
  const site = await getPublicSiteContent();
  const { hero } = site;

  return (
    <main className="relative flex-1 overflow-hidden bg-[#FAF9F7] text-slate-700">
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
        <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 py-12 text-center sm:py-16">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">
            {hero.eyebrow}
          </p>
          <h1 className="w-full font-[var(--font-sans)] text-[clamp(2.25rem,7.6vw,5rem)] font-bold leading-[1.05] tracking-tight text-slate-950">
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

          <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
            {site.homePage.cards.map((card) => {
              const Icon = HOME_ICONS[card.icon] || Package;
              return (
              <Link
                key={card.id}
                href={card.href}
                className={`group flex min-h-64 flex-col items-center justify-center rounded-2xl border border-white/80 px-8 py-8 text-slate-800 shadow-sm shadow-slate-400/5 transition duration-200 hover:-translate-y-0.5 hover:border-white hover:shadow-md ${card.icon === 'about' ? 'bg-gradient-to-br from-[#DDF7E8] to-[#EFFBF4]' : 'bg-gradient-to-br from-[#DCEBFF] to-[#EEF5FF]'}`}
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-white/80 shadow-sm ring-1 ring-white" aria-hidden="true">
                  <Icon size={30} stroke="url(#ocean-icon-gradient)" strokeWidth={1.8} />
                </span>
                <h2 className="mt-4 font-[var(--font-display)] text-lg font-semibold text-slate-900">{card.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{card.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#0E6BA8]">
                  Explore
                  <FiArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" size={15} aria-hidden="true" />
                </span>
              </Link>
              );
            })}
          </div>
        </div>
    </main>
  );
}
