import { requireUser } from '../../../lib/server-api';
import { SectionHeading, Badge } from '../../../components/ui';
import { PasswordForm } from '../../../components/password-form';

export default async function SettingsPage() {
  const user = await requireUser();
  return <>
    <SectionHeading eyebrow="YOUR ACCOUNT / SETTINGS" title="A little personal housekeeping." description="Your identity in the workspace, and the keys that keep it yours." />
    <section className="mb-10 grid gap-6 border-y border-line py-7 sm:grid-cols-3"><div><p className="mb-2 text-[9px] tracking-[.15em] text-muted">NAME</p><p className="text-sm">{user.name}</p></div><div><p className="mb-2 text-[9px] tracking-[.15em] text-muted">EMAIL</p><p className="break-all text-sm">{user.email}</p></div><div><p className="mb-2 text-[9px] tracking-[.15em] text-muted">ROLE</p><Badge>{user.role === 'SUPER_ADMIN' ? 'Super admin' : 'Admin'}</Badge></div></section>
    <section className="max-w-2xl"><h2 className="mb-2 font-serif text-2xl tracking-[-.03em]">Change your password</h2><p className="mb-7 text-xs leading-6 text-muted">Keep your account in good hands. Choose a password you don’t use anywhere else.</p><PasswordForm /></section>
  </>;
}
