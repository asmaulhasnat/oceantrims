import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import { Brand } from '../../components/brand';
import { ResetPasswordForm } from '../../components/reset-password-form';

export const metadata: Metadata = { title: 'Reset password', robots: { index: false, follow: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <main className="flex min-h-svh flex-col px-7 py-8 sm:px-14">
      <Link href="/login" className="flex w-fit items-center gap-2 text-xs text-muted hover:text-ink">
        <ArrowLeft size={14} />Back to sign in
      </Link>
      <div className="my-auto w-full max-w-md self-center py-12">
        <div className="mb-10"><Brand priority /></div>
        <p className="mb-3 text-[10px] font-medium tracking-[.2em] text-muted">ACCOUNT RECOVERY</p>
        <h1 className="font-[var(--font-display)] text-3xl font-semibold tracking-tight">Set a new password.</h1>
        <p className="mb-8 mt-3 text-sm leading-6 text-muted">Choose a new password for your Ocean Trims account. All active sessions will be signed out.</p>
        <ResetPasswordForm initialToken={token || ''} />
      </div>
    </main>
  );
}
