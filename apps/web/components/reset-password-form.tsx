'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { api } from '../lib/client-api';
import { Button, Feedback, Field, Input } from './ui';

export function ResetPasswordForm({ initialToken = '' }: { initialToken?: string }) {
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    try {
      const result = await api<{ message: string }>('auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: token.trim(), newPassword }),
      });
      setMessage(result.message);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {!initialToken && (
        <Field label="Reset token">
          <Input
            value={token}
            onChange={event => setToken(event.target.value)}
            required
            minLength={32}
            maxLength={128}
            placeholder="Paste your reset token"
          />
        </Field>
      )}
      <Field label="New password" hint="Use at least 8 characters.">
        <span className="relative block">
          <Input
            type={visible ? 'text' : 'password'}
            value={newPassword}
            onChange={event => setNewPassword(event.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            className="pr-12"
            placeholder="Enter a new password"
          />
          <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 px-4 text-muted">
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </span>
      </Field>
      <Field label="Confirm new password">
        <Input
          type={visible ? 'text' : 'password'}
          value={confirmPassword}
          onChange={event => setConfirmPassword(event.target.value)}
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
          placeholder="Re-enter your new password"
        />
      </Field>
      <Feedback message={error} error />
      <Feedback message={message} />
      {message ? (
        <Link
          href="/login"
          className="inline-flex w-full items-center justify-between rounded-sm bg-ink px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-charcoal"
        >
          Sign in with new password
          <ArrowRight size={17} />
        </Link>
      ) : (
        <Button type="submit" disabled={busy} className="w-full justify-between">
          {busy ? 'Resetting password…' : 'Reset password'}
          <ArrowRight size={17} />
        </Button>
      )}
      <p className="text-xs text-muted">
        Ready to sign in?{' '}
        <Link href="/login" className="text-ink underline underline-offset-4">Go to sign in</Link>
      </p>
    </form>
  );
}
