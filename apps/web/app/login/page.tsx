import { Brand } from '../../components/brand';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getSession } from '../../lib/server-api';
import { LoginForm } from '../../components/login-form';

export const metadata: Metadata = { title: 'Staff sign in', robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getSession()) redirect('/admin');
  return <main className="grid min-h-svh lg:grid-cols-[.9fr_1.1fr]">
    <section className="relative hidden flex-col overflow-hidden bg-charcoal px-14 py-12 text-canvas lg:flex">
      <div className="flex items-center justify-between border-b border-white/15 pb-6"><span className="text-xs font-medium tracking-[.2em]">OCEAN TRIMS</span><span className="text-[9px] tracking-widest text-accent">STAFF EDITION</span></div>
      <div className="my-auto py-14"><p className="mb-7 text-[10px] tracking-[.2em] text-accent">BEHIND EVERY FINISHING TOUCH</p><h2 className="max-w-md font-serif text-[clamp(3.5rem,5vw,5rem)] leading-[1.04] tracking-[-.05em]">Good details.<br /><em className="text-accent">Well managed.</em></h2><div className="my-12 h-px w-16 bg-accent/50" /><p className="max-w-xs text-sm leading-7 text-white/50">The home of our collection, our people, and the small decisions that make a lasting impression.</p></div>
      <div className="grid grid-cols-3 border-y border-white/15 py-5 text-[9px] tracking-[.12em] text-white/45"><span>01 / CURATE</span><span>02 / REFINE</span><span>03 / PUBLISH</span></div>
      <p className="mt-8 flex items-center justify-between text-[10px] text-white/40">Apparel & textile accessories<ArrowUpRight size={16} /></p>
    </section>
    <section className="flex flex-col px-7 py-8 sm:px-14 lg:px-[15%]">
      <Link href="/" className="flex w-fit items-center gap-2 text-xs text-muted hover:text-ink"><ArrowLeft size={14} />Back to website</Link>
      <div className="my-auto w-full max-w-md self-center py-12">
        <div className="mb-12"><Brand priority /></div>
        <p className="mb-3 text-[10px] font-medium tracking-[.2em] text-muted">YOUR WORKSPACE</p>
        <h1 className="font-serif text-4xl tracking-[-.04em]">Welcome back.</h1>
        <p className="mb-9 mt-3 text-sm text-muted">Sign in to tend to the details.</p>
        <LoginForm />
      </div>
      <p className="text-[10px] tracking-[.1em] text-muted/70">OCEAN TRIMS / PRIVATE WORKSPACE</p>
    </section>
  </main>;
}
