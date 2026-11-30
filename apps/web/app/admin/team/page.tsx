import { redirect } from 'next/navigation';
import { requireUser, serverApi } from '../../../lib/server-api';
import type { CustomRole, User } from '../../../lib/types';
import { hasPermission, type AccessPointDef } from '../../../lib/rbac';
import { TeamManager } from '../../../components/team-manager';

export default async function TeamPage() {
  const user = await requireUser();
  if (!hasPermission(user, 'users.read')) redirect('/admin');
  const [users, rolePayload] = await Promise.all([
    serverApi<User[]>('admin/users'),
    serverApi<{ accessPoints: AccessPointDef[]; roles: CustomRole[] }>('admin/roles'),
  ]);
  return (
    <TeamManager
      initialUsers={users}
      initialRoles={rolePayload.roles}
      accessPoints={rolePayload.accessPoints}
      currentId={user.id}
      currentRole={user.role}
      canManageUsers={hasPermission(user, 'users.manage')}
      canManageRoles={hasPermission(user, 'roles.manage')}
    />
  );
}
