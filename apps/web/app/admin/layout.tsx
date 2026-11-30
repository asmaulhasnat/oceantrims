import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { requireUser } from '../../lib/server-api';
import { AdminShell } from '../../components/admin-shell';

export const metadata: Metadata = { title: 'Workspace', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return <AdminShell user={user}>{children}</AdminShell>;
}
