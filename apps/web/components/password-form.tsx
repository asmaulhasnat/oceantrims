'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../lib/client-api';
import { Button, Feedback, Field, Input } from './ui';

export function PasswordForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    const form = new FormData(event.currentTarget);
    if (form.get('newPassword') !== form.get('confirmPassword')) { setError('The new passwords do not match.'); return; }
    setBusy(true);
    try { await api('auth/password', { method: 'POST', body: JSON.stringify({ currentPassword: form.get('currentPassword'), newPassword: form.get('newPassword') }) }); router.replace('/login'); router.refresh(); }
    catch (error) { setError(error instanceof Error ? error.message : 'Unable to change password'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="max-w-lg space-y-5"><Field label="Current password"><Input name="currentPassword" type="password" autoComplete="current-password" maxLength={128} required /></Field><Field label="New password" hint="Use at least 8 characters."><Input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></Field><Field label="Confirm new password"><Input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></Field><Feedback message={error} error /><p className="text-xs leading-6 text-muted">Changing your password signs you out of all devices. You’ll sign in again with the new password.</p><Button type="submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</Button></form>;
}
