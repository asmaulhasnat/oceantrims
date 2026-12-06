import { Brand } from '../../components/brand';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import { getSession } from '../../lib/server-api';
import { LoginForm } from '../../components/login-form';

export const metadata: Metadata = { title: 'Staff sign in', robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getSession()) redirect('/admin');
  return <main className="min-h-svh bg-white">
    <section className="mx-auto flex min-h-svh w-full max-w-7xl flex-col px-7 py-8 sm:px-14 lg:px-16">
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
