import { redirect } from 'next/navigation';
import { requireUser, serverApi } from '../../../lib/server-api';
import type { User } from '../../../lib/types';
import { TeamManager } from '../../../components/team-manager';

export default async function TeamPage() {
  const user = await requireUser();
  if (user.role !== 'SUPER_ADMIN') redirect('/admin');
  return <TeamManager initialUsers={await serverApi<User[]>('admin/users')} currentId={user.id} />;
}
