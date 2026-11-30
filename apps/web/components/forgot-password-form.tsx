'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { api } from '../lib/client-api';
import { Button, Feedback, Field, Input } from './ui';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [resetUrl, setResetUrl] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    setResetUrl('');
    try {
      const result = await api<{ message: string; resetUrl?: string }>('auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMessage(result.message);
      if (result.resetUrl) setResetUrl(result.resetUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process request');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Field label="Email address">
        <Input
          type="email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          autoComplete="email"
          required
          maxLength={254}
          placeholder="you@oceantrims.com"
        />
      </Field>
      <Feedback message={error} error />
      <Feedback message={message} />
      {resetUrl && (
        <div className="border border-line bg-sage/40 p-4 text-xs leading-6">
          <p className="font-medium text-ink">Password reset link ready:</p>
          <Link href={resetUrl} className="mt-1 inline-flex items-center gap-1.5 font-medium text-brand-teal underline underline-offset-4">
            Continue to reset password <ArrowRight size={13} />
          </Link>
        </div>
      )}
      <Button type="submit" disabled={busy} className="w-full justify-between">
        {busy ? 'Generating reset link…' : 'Send reset link'}
        <ArrowRight size={17} />
      </Button>
      <p className="text-xs text-muted">
        Remembered your password?{' '}
        <Link href="/login" className="text-ink underline underline-offset-4">Back to sign in</Link>
      </p>
    </form>
  );
}
