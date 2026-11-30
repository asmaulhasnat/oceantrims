import Link from 'next/link';
import { requireUser } from '../../../lib/server-api';
import { SectionHeading, Badge } from '../../../components/ui';
import { ProfileForm } from '../../../components/profile-form';
import { PasswordForm } from '../../../components/password-form';

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <>
      <SectionHeading
        eyebrow="YOUR ACCOUNT / SETTINGS"
        title="Profile & security."
        description="Edit your name and email address, or update your password."
      />

      <section className="mb-10 grid gap-6 border-y border-line py-7 sm:grid-cols-3">
        <div>
          <p className="mb-2 text-[9px] tracking-[.15em] text-muted">NAME</p>
          <p className="text-sm">{user.name}</p>
        </div>
        <div>
          <p className="mb-2 text-[9px] tracking-[.15em] text-muted">EMAIL</p>
          <p className="break-all text-sm">{user.email}</p>
        </div>
        <div>
          <p className="mb-2 text-[9px] tracking-[.15em] text-muted">ROLE</p>
          <Badge>{user.role === 'SUPER_ADMIN' ? 'Super admin' : 'Admin'}</Badge>
        </div>
      </section>

      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="mb-2 font-[var(--font-display)] text-xl font-semibold tracking-tight">
            Edit profile
          </h2>
          <p className="mb-7 text-xs leading-6 text-muted">
            Update the name and email address shown on your workspace account.
          </p>
          <ProfileForm user={user} />
        </section>

        <section>
          <h2 className="mb-2 font-[var(--font-display)] text-xl font-semibold tracking-tight">
            Change password
          </h2>
          <p className="mb-7 text-xs leading-6 text-muted">
            Choose a strong password you don’t use anywhere else.{' '}
            <Link href="/forgot-password" className="text-brand-teal underline underline-offset-4">
              Forgot current password?
            </Link>
          </p>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
