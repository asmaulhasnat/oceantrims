import Link from 'next/link';
import { Mail, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { ContactForm } from '../../../components/contact-form';
import { getPublicSiteContent } from '../../../lib/site-content';

export const dynamic = 'force-dynamic';

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const [params, site] = await Promise.all([searchParams, getPublicSiteContent()]);
  const { contactPage } = site;

  return (
      <main className="flex-1 border-b border-slate-200/80 bg-[#FAF9F7] py-12 text-slate-900 lg:py-16">
        <svg aria-hidden="true" className="pointer-events-none absolute size-0 overflow-hidden">
          <defs>
            <linearGradient id="contact-icon-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ed2526" />
              <stop offset="24%" stopColor="#ed7c19" />
              <stop offset="48%" stopColor="#e5c928" />
              <stop offset="68%" stopColor="#219448" />
              <stop offset="84%" stopColor="#0e6ba8" />
              <stop offset="100%" stopColor="#793daa" />
            </linearGradient>
          </defs>
        </svg>
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="mb-10 max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2.5">
              <span className="h-px w-6 bg-[#0E6BA8]" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0E6BA8]">
                {contactPage.eyebrow}
              </span>
            </div>
            <h1 className="font-[var(--font-sans)] text-3xl font-semibold leading-[1.1] tracking-tight text-slate-950 sm:text-4xl lg:text-[2.75rem]">
              {contactPage.titlePrefix}{' '}
              <span className="font-serif font-normal italic tracking-normal text-[#0E6BA8]">
                {contactPage.titleHighlight}
              </span>{' '}
              {contactPage.titleSuffix}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">{contactPage.subtitle}</p>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ContactForm defaultTopic={params.topic} inquiryTypes={contactPage.inquiryTypes} interestCategories={contactPage.interestCategories} />
            </div>

            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0E6BA8]">
                  {contactPage.deskEyebrow}
                </p>
                <h2 className="mt-2 font-[var(--font-display)] text-lg font-semibold text-slate-950">
                  {contactPage.deskTitle}
                </h2>
                <div className="mt-4 space-y-3.5 text-sm text-slate-600">
                  <div className="flex items-start gap-3">
                    <Mail size={16} stroke="url(#contact-icon-gradient)" className="mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Email</p>
                      <a
                        href={`mailto:${contactPage.email}`}
                        className="font-medium text-slate-900 hover:text-[#0E6BA8]"
                      >
                        {contactPage.email}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Sparkles size={16} stroke="url(#contact-icon-gradient)" className="mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Sample Turnaround</p>
                      <p className="font-medium text-slate-900">{contactPage.turnaround}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck size={16} stroke="url(#contact-icon-gradient)" className="mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Compliance</p>
                      <p className="font-medium text-slate-900">{contactPage.compliance}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin size={16} stroke="url(#contact-icon-gradient)" className="mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Supply Coverage</p>
                      <p className="font-medium text-slate-900">{contactPage.coverage}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/80 bg-gradient-to-br from-[#DCEBFF] to-[#EEF5FF] p-6 text-slate-800 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0E6BA8]">
                  {contactPage.browseEyebrow}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{contactPage.browseText}</p>
                <Link
                  href="/productscategory"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0E6BA8] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0A5587]"
                >
                  {contactPage.browseCtaLabel} &rarr;
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
  );
}
