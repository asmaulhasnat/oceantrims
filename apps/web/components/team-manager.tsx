'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, ShieldCheck, Users, Settings2, Trash2, KeyRound } from 'lucide-react';
import { api } from '../lib/client-api';
import type { Role, User } from '../lib/types';
import { Badge, Button, Feedback, Field, Input, SectionHeading, Select } from './ui';
import { Modal } from './modal';

export function TeamManager({ initialUsers, currentId }: { initialUsers: User[]; currentId: string }) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);
  const [resetting, setResetting] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [role, setRole] = useState<Role>('ADMIN');
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const user = await api<User>('admin/users', { method: 'POST', body: JSON.stringify(Object.fromEntries(form)) });
      setUsers(current => [...current, user]); setAdding(false); setNotice(`${user.name} has been added to the team.`); router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to create account'); }
    finally { setBusy(false); }
  }
  async function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editing) return;
    setBusy(true); setError('');
    try {
      const user = await api<User>(`admin/users/${editing.id}`, { method: 'PUT', body: JSON.stringify({ role, isActive }) });
      setUsers(current => current.map(item => item.id === user.id ? user : item)); setEditing(null); setNotice(`Access updated for ${user.name}. Their previous sessions have been signed out.`); router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to update access'); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true); setError('');
    try {
      await api(`admin/users/${deleting.id}`, { method: 'DELETE' });
      setUsers(current => current.filter(item => item.id !== deleting.id));
      setNotice(`${deleting.name} has been deleted.`);
      setDeleting(null);
      router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to delete account'); }
    finally { setBusy(false); }
  }
  async function resetUserPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!resetting) return;
    setBusy(true); setError('');
    try {
      const result = await api<{ message: string }>(`admin/users/${resetting.id}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ newPassword }),
      });
      setNotice(result.message);
      setResetting(null);
      setNewPassword('');
      router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to reset password'); }
    finally { setBusy(false); }
  }
  return <>
    <SectionHeading eyebrow="SUPER ADMIN / PEOPLE & ACCESS" title="The people behind the details." description="A small team, with clear responsibilities. Add staff and decide who can manage the workspace." action={<Button onClick={() => { setError(''); setAdding(true); }}><Plus size={15} />Add team member</Button>} />
    {notice && <div className="mb-6"><Feedback message={notice} /></div>}
    <div className="mb-9 grid gap-5 md:grid-cols-2"><div className="flex gap-4 border border-line p-5"><Users size={20} strokeWidth={1.3} className="mt-1 shrink-0 text-muted" /><div><h2 className="text-xs font-semibold">Admin</h2><p className="mt-2 text-xs leading-6 text-muted">Creates, edits, publishes and removes products. Can change their own password.</p></div></div><div className="flex gap-4 border border-line bg-sage/40 p-5"><ShieldCheck size={20} strokeWidth={1.3} className="mt-1 shrink-0 text-muted" /><div><h2 className="text-xs font-semibold">Super admin</h2><p className="mt-2 text-xs leading-6 text-muted">Everything an admin can do, plus adding staff, assigning roles and deactivating accounts.</p></div></div></div>
    <div className="overflow-x-auto"><table className="w-full min-w-150 text-left"><thead><tr className="border-y border-line text-[9px] uppercase tracking-[.14em] text-muted"><th className="py-4 font-medium">Team member</th><th className="px-4 font-medium">Responsibility</th><th className="px-4 font-medium">Account</th><th className="text-right font-medium">Access</th></tr></thead><tbody>{users.map(user => <tr key={user.id} className="border-b border-line"><td className="py-6"><div className="flex items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sage text-xs">{user.name.split(' ').map(p => p[0]).slice(0, 2).join('')}</span><span><span className="text-[13px] font-medium">{user.name}{user.id === currentId && <span className="ml-2 text-[9px] text-muted">YOU</span>}</span><span className="mt-1 block text-[11px] text-muted">{user.email}</span></span></div></td><td className="px-4 text-xs">{user.role === 'SUPER_ADMIN' ? 'Super admin' : 'Admin'}</td><td className="px-4"><Badge active={user.isActive}>{user.isActive ? 'Active' : 'Deactivated'}</Badge></td><td className="text-right">{user.id === currentId ? <span className="text-[10px] text-muted">Your account</span> : <div className="inline-flex items-center gap-1"><button onClick={() => { setEditing(user); setRole(user.role); setIsActive(user.isActive); setError(''); }} className="inline-flex items-center gap-2 p-2 text-[11px] hover:bg-sage"><Settings2 size={13} />Manage</button><button onClick={() => { setResetting(user); setNewPassword(''); setError(''); }} aria-label={`Reset password for ${user.name}`} title="Reset password" className="p-2 text-muted hover:bg-sage hover:text-ink"><KeyRound size={14} /></button><button onClick={() => { setDeleting(user); setError(''); }} aria-label={`Delete ${user.name}`} title="Delete account" className="p-2 text-muted hover:bg-red-50 hover:text-red-700"><Trash2 size={14} /></button></div>}</td></tr>)}</tbody></table></div>
    <p className="mt-6 text-[10px] leading-6 text-muted">Account changes take effect immediately. Deactivation preserves the team member’s activity history.</p>
    {adding && <Modal title="Make room for someone new." subtitle="ADD TEAM MEMBER" onClose={() => setAdding(false)} busy={busy}><form onSubmit={add} className="space-y-5"><Field label="Full name"><Input name="name" autoComplete="name" required minLength={2} maxLength={100} autoFocus /></Field><Field label="Email address"><Input name="email" type="email" autoComplete="off" required maxLength={254} /></Field><Field label="Initial password" hint="At least 8 characters. Share securely and ask them to change it after signing in."><Input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} /></Field><Field label="Role"><Select name="role" defaultValue="ADMIN"><option value="ADMIN">Admin — manage the collection</option><option value="SUPER_ADMIN">Super admin — manage collection and staff</option></Select></Field><Feedback message={error} error /><div className="flex justify-end gap-4 border-t border-line pt-5"><button disabled={busy} type="button" onClick={() => setAdding(false)} className="text-xs text-muted">Cancel</button><Button type="submit" disabled={busy}>{busy ? 'Adding…' : 'Add team member'}</Button></div></form></Modal>}
    {editing && <Modal title={`Access for ${editing.name}.`} subtitle="MANAGE ACCESS" onClose={() => setEditing(null)} busy={busy}><form onSubmit={update} className="space-y-5"><p className="text-sm text-muted">{editing.email}</p><Field label="Responsibility"><Select value={role} onChange={event => setRole(event.target.value as Role)}><option value="ADMIN">Admin</option><option value="SUPER_ADMIN">Super admin</option></Select></Field><Field label="Account status"><Select value={isActive ? 'active' : 'inactive'} onChange={event => setIsActive(event.target.value === 'active')}><option value="active">Active — allow sign in</option><option value="inactive">Deactivated — block sign in</option></Select></Field><p className="text-xs leading-6 text-muted">Saving access changes signs this person out of all existing sessions.</p><Feedback message={error} error /><div className="flex justify-end gap-4 border-t border-line pt-5"><button type="button" disabled={busy} onClick={() => setEditing(null)} className="text-xs text-muted">Cancel</button><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save access'}</Button></div></form></Modal>}
    {deleting && <Modal title={`Remove ${deleting.name}?`} subtitle="DELETE ACCOUNT" onClose={() => setDeleting(null)} busy={busy}><div className="space-y-5"><p className="text-sm leading-7 text-muted">This permanently removes <strong>{deleting.email}</strong> and signs out all of their active sessions. This action cannot be undone.</p><Feedback message={error} error /><div className="flex justify-end gap-4 border-t border-line pt-5"><button type="button" disabled={busy} onClick={() => setDeleting(null)} className="text-xs text-muted">Cancel</button><Button type="button" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Delete account'}</Button></div></div></Modal>}
    {resetting && <Modal title={`Reset password for ${resetting.name}.`} subtitle="RESET PASSWORD" onClose={() => setResetting(null)} busy={busy}><form onSubmit={resetUserPassword} className="space-y-5"><p className="text-sm text-muted">{resetting.email}</p><Field label="New password" hint="At least 8 characters. Active sessions for this account will be signed out."><Input type="password" value={newPassword} onChange={event => setNewPassword(event.target.value)} autoComplete="new-password" required minLength={8} maxLength={128} autoFocus /></Field><Feedback message={error} error /><div className="flex justify-end gap-4 border-t border-line pt-5"><button type="button" disabled={busy} onClick={() => setResetting(null)} className="text-xs text-muted">Cancel</button><Button type="submit" disabled={busy}>{busy ? 'Resetting…' : 'Reset password'}</Button></div></form></Modal>}
  </>;
}
