import Link from 'next/link';
import { Mail, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { ContactForm } from '../../components/contact-form';
import { PublicHeader } from '../../components/public-header';

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <PublicHeader />
      <main className="border-b border-slate-200/80 bg-[#FAF9F7] py-12 text-slate-900 lg:py-16">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="mb-10 max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2.5">
              <span className="h-px w-6 bg-[#C5892F]" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B4771F]">
                Contact &amp; Sample Desk
              </span>
            </div>
            <h1 className="font-[var(--font-display)] text-3xl font-semibold leading-[1.1] tracking-tight text-slate-950 sm:text-4xl lg:text-[2.75rem]">
              Request a{' '}
              <span className="font-serif font-normal italic tracking-normal text-[#B4771F]">
                sample kit
              </span>{' '}
              or custom quote.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Connect with the Ocean Trims sourcing and engineering desk for custom sample cards, logo embossing molds, or export bulk pricing.
            </p>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ContactForm defaultTopic={params.topic} />
            </div>

            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B4771F]">
                  Direct Desk
                </p>
                <h2 className="mt-2 font-[var(--font-display)] text-lg font-semibold text-slate-950">
                  Ocean Trims Merchandising
                </h2>
                <div className="mt-4 space-y-3.5 text-sm text-slate-600">
                  <div className="flex items-start gap-3">
                    <Mail size={16} className="mt-0.5 shrink-0 text-[#B4771F]" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Email</p>
                      <a
                        href="mailto:hrd@oceantrims.com"
                        className="font-medium text-slate-900 hover:text-[#B4771F]"
                      >
                        hrd@oceantrims.com
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Sparkles size={16} className="mt-0.5 shrink-0 text-[#B4771F]" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Sample Turnaround</p>
                      <p className="font-medium text-slate-900">7–10 business days</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#B4771F]" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Compliance</p>
                      <p className="font-medium text-slate-900">OEKO-TEX® &amp; Nickel-Free</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-[#B4771F]" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Supply Coverage</p>
                      <p className="font-medium text-slate-900">Global Apparel Exporters</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-950 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C5892F]">
                  Browse First?
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  View all 37+ trim styles with product codes before requesting your physical sample card.
                </p>
                <Link
                  href="/products"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#C5892F] px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-[#d6993e]"
                >
                  Explore catalog &rarr;
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
