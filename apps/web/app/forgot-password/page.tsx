import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import { Brand } from '../../components/brand';
import { ForgotPasswordForm } from '../../components/forgot-password-form';

export const metadata: Metadata = { title: 'Forgot password', robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-svh flex-col px-7 py-8 sm:px-14">
      <Link href="/login" className="flex w-fit items-center gap-2 text-xs text-muted hover:text-ink">
        <ArrowLeft size={14} />Back to sign in
      </Link>
      <div className="my-auto w-full max-w-md self-center py-12">
        <div className="mb-10"><Brand priority /></div>
        <p className="mb-3 text-[10px] font-medium tracking-[.2em] text-muted">ACCOUNT RECOVERY</p>
        <h1 className="font-[var(--font-display)] text-3xl font-semibold tracking-tight">Forgot your password?</h1>
        <p className="mb-8 mt-3 text-sm leading-6 text-muted">Enter your staff email address to generate a password reset link.</p>
        <ForgotPasswordForm />
      </div>
    </main>
  );
}
