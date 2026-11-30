'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { api } from '../lib/client-api';
import { Button, Field, Input, Feedback } from './ui';

export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      await api('auth/login', { method: 'POST', body: JSON.stringify({ email: form.get('email'), password: form.get('password') }) });
      router.replace('/admin'); router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to sign in'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="space-y-6">
    <Field label="Email address"><Input name="email" type="email" autoComplete="username" required maxLength={254} placeholder="you@oceantrims.com" /></Field>
    <Field label="Password"><span className="relative block"><Input name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" required maxLength={128} className="pr-12" placeholder="Enter your password" /><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 px-4 text-muted">{visible ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></Field>
    <Feedback message={error} error />
    <Button type="submit" disabled={busy} className="w-full justify-between">{busy ? 'Signing in…' : 'Enter workspace'}<ArrowRight size={17} /></Button>
    <div className="flex items-center justify-between pt-1 text-xs">
      <Link href="/forgot-password" className="text-brand-teal underline-offset-4 hover:underline">Forgot password?</Link>
      <Link href="/reset-password" className="text-muted underline-offset-4 hover:text-ink hover:underline">Have a reset token?</Link>
    </div>
    <p className="flex items-center gap-2 pt-2 text-[11px] leading-5 text-muted"><LockKeyhole size={13} className="shrink-0" />For authorised Ocean Trims staff. Need access? Contact your super admin.</p>
  </form>;
}
