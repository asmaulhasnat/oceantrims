'use client';
import { useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, ShieldCheck, Users, Settings2, Trash2, KeyRound, Pencil, Lock } from 'lucide-react';
import { api } from '../lib/client-api';
import type { CustomRole, Role, User } from '../lib/types';
import type { AccessPointDef } from '../lib/rbac';
import { Badge, Button, Feedback, Field, Input, SectionHeading, Select, Textarea } from './ui';
import { Modal } from './modal';

type Tab = 'users' | 'roles';

type RoleDraft = {
  id?: string;
  key: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem?: boolean;
};

export function TeamManager({
  initialUsers,
  initialRoles,
  accessPoints,
  currentId,
  currentRole,
  canManageUsers,
  canManageRoles,
}: {
  initialUsers: User[];
  initialRoles: CustomRole[];
  accessPoints: AccessPointDef[];
  currentId: string;
  currentRole: Role;
  canManageUsers: boolean;
  canManageRoles: boolean;
}) {
  const router = useRouter();
  const isSuperAdmin = currentRole === 'SUPER_ADMIN';
  const [tab, setTab] = useState<Tab>('users');
  const [users, setUsers] = useState(initialUsers);
  const [roles, setRoles] = useState(initialRoles);

  // User modals
  const [adding, setAdding] = useState(false);
  const [addRoleChoice, setAddRoleChoice] = useState('ADMIN'); // 'SUPER_ADMIN' | 'ADMIN' | customRoleId
  const [editing, setEditing] = useState<User | null>(null);
  const [editRoleChoice, setEditRoleChoice] = useState('ADMIN');
  const [deleting, setDeleting] = useState<User | null>(null);
  const [resetting, setResetting] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [isActive, setIsActive] = useState(true);

  // Role modal
  const [roleDraft, setRoleDraft] = useState<RoleDraft | null>(null);
  const [deletingRole, setDeletingRole] = useState<CustomRole | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const customRoles = useMemo(() => roles.filter((r) => !r.isSystem), [roles]);

  const groupedAccessPoints = useMemo(() => {
    const groups = new Map<string, AccessPointDef[]>();
    for (const ap of accessPoints) {
      const list = groups.get(ap.group) || [];
      list.push(ap);
      groups.set(ap.group, list);
    }
    return Array.from(groups.entries());
  }, [accessPoints]);

  function resolveRolePayload(choice: string): { role: Role; customRoleId: string | null } {
    if (choice === 'SUPER_ADMIN') return { role: 'SUPER_ADMIN', customRoleId: null };
    if (choice === 'ADMIN') return { role: 'ADMIN', customRoleId: null };
    return { role: 'ADMIN', customRoleId: choice };
  }

  function userRoleLabel(u: User): string {
    if (u.role === 'SUPER_ADMIN') return 'Super Admin';
    if (u.customRole?.name) return u.customRole.name;
    return 'Admin';
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const { role, customRoleId } = resolveRolePayload(addRoleChoice);
    try {
      const user = await api<User>('admin/users', {
        method: 'POST',
        body: JSON.stringify({
          name: form.get('name'),
          email: form.get('email'),
          password: form.get('password'),
          role,
          ...(customRoleId ? { customRoleId } : {}),
        }),
      });
      setUsers((current) => [...current, user]);
      setAdding(false);
      setNotice(`${user.name} has been added to the team.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account');
    } finally {
      setBusy(false);
    }
  }

  async function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError('');
    const { role, customRoleId } = resolveRolePayload(editRoleChoice);
    try {
      const user = await api<User>(`admin/users/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify({ name: editName, email: editEmail, role, customRoleId, isActive }),
      });
      setUsers((current) => current.map((item) => (item.id === user.id ? user : item)));
      setEditing(null);
      setNotice(`Account updated for ${user.name}. Their previous sessions have been signed out.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update access');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    setError('');
    try {
      await api(`admin/users/${deleting.id}`, { method: 'DELETE' });
      setUsers((current) => current.filter((item) => item.id !== deleting.id));
      setNotice(`${deleting.name} has been deleted.`);
      setDeleting(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete account');
    } finally {
      setBusy(false);
    }
  }

  async function resetUserPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!resetting) return;
    setBusy(true);
    setError('');
    try {
      const result = await api<{ message: string }>(`admin/users/${resetting.id}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ newPassword }),
      });
      setNotice(result.message);
      setResetting(null);
      setNewPassword('');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password');
    } finally {
      setBusy(false);
    }
  }

  async function saveRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!roleDraft) return;
    setBusy(true);
    setError('');
    try {
      const saved = await api<CustomRole>(`admin/roles${roleDraft.id ? `/${roleDraft.id}` : ''}`, {
        method: roleDraft.id ? 'PUT' : 'POST',
        body: JSON.stringify({
          key: roleDraft.key,
          name: roleDraft.name,
          description: roleDraft.description,
          permissions: roleDraft.permissions,
        }),
      });
      setRoles((prev) =>
        [...prev.filter((r) => r.id !== saved.id), saved].sort(
          (a, b) => Number(b.isSystem) - Number(a.isSystem) || a.name.localeCompare(b.name),
        ),
      );
      setRoleDraft(null);
      setNotice(`Role "${saved.name}" ${roleDraft.id ? 'updated' : 'created'} with ${saved.permissions.length} access point(s).`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save role');
    } finally {
      setBusy(false);
    }
  }

  async function confirmDeleteRole() {
    if (!deletingRole) return;
    setBusy(true);
    setError('');
    try {
      await api(`admin/roles/${deletingRole.id}`, { method: 'DELETE' });
      setRoles((prev) => prev.filter((r) => r.id !== deletingRole.id));
      setNotice(`Role "${deletingRole.name}" deleted.`);
      setDeletingRole(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete role');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SectionHeading
        eyebrow="WORKSPACE / PEOPLE & RBAC"
        title="Team, roles & access points."
        description="Create staff accounts, define custom roles with granular access points, and control who can manage each module."
        action={
          <div className="flex flex-wrap gap-3">
            {canManageRoles ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setTab('roles');
                  setRoleDraft({
                    key: '',
                    name: '',
                    description: '',
                    permissions: ['overview.view', 'products.read'],
                  });
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-line bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
              >
                <ShieldCheck size={15} />
                Create role
              </button>
            ) : null}
            {canManageUsers ? (
              <Button
                onClick={() => {
                  setError('');
                  setAddRoleChoice('ADMIN');
                  setAdding(true);
                }}
              >
                <Plus size={15} />
                Add team member
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2 border-b border-line pb-4">
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`inline-flex items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold transition-colors ${
            tab === 'users' ? 'bg-charcoal text-white' : 'border border-line bg-white text-muted hover:border-ink hover:text-ink'
          }`}
        >
          <Users size={14} /> Team Members ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('roles')}
          className={`inline-flex items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold transition-colors ${
            tab === 'roles' ? 'bg-charcoal text-white' : 'border border-line bg-white text-muted hover:border-ink hover:text-ink'
          }`}
        >
          <ShieldCheck size={14} /> Roles &amp; Access Points ({roles.length})
        </button>
      </div>

      {notice && (
        <div className="mb-6">
          <Feedback message={notice} />
        </div>
      )}
      {error && !adding && !editing && !deleting && !resetting && !roleDraft && !deletingRole ? (
        <div className="mb-6">
          <Feedback message={error} error />
        </div>
      ) : null}

      {tab === 'users' ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-150 text-left">
              <thead>
                <tr className="border-y border-line text-[9px] uppercase tracking-[.14em] text-muted">
                  <th className="py-4 font-medium">Team member</th>
                  <th className="px-4 font-medium">Role</th>
                  <th className="px-4 font-medium">Account</th>
                  <th className="text-right font-medium">Access</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const canManageRow =
                    canManageUsers &&
                    user.id !== currentId &&
                    (isSuperAdmin || user.role !== 'SUPER_ADMIN');
                  return (
                    <tr key={user.id} className="border-b border-line">
                      <td className="py-5">
                        <div className="flex items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sage text-xs">
                            {user.name
                              .split(' ')
                              .map((p) => p[0])
                              .slice(0, 2)
                              .join('')}
                          </span>
                          <span>
                            <span className="text-[13px] font-medium">
                              {user.name}
                              {user.id === currentId && <span className="ml-2 text-[9px] text-muted">YOU</span>}
                            </span>
                            <span className="mt-1 block text-[11px] text-muted">{user.email}</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-4 text-xs">
                        <p className="font-medium text-ink">{userRoleLabel(user)}</p>
                        {user.customRole?.key ? (
                          <p className="font-mono text-[10px] text-muted">{user.customRole.key}</p>
                        ) : null}
                      </td>
                      <td className="px-4">
                        <Badge active={user.isActive}>{user.isActive ? 'Active' : 'Deactivated'}</Badge>
                      </td>
                      <td className="text-right">
                        {user.id === currentId ? (
                          <span className="text-[10px] text-muted">Your account</span>
                        ) : !canManageRow ? (
                          <span className="text-[10px] text-muted">{user.role === 'SUPER_ADMIN' ? 'Super admin' : 'Read only'}</span>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditing(user);
                                setEditName(user.name);
                                setEditEmail(user.email);
                                setEditRoleChoice(
                                  user.role === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : user.customRoleId || 'ADMIN',
                                );
                                setIsActive(user.isActive);
                                setError('');
                              }}
                              className="inline-flex items-center gap-2 p-2 text-[11px] hover:bg-sage"
                            >
                              <Settings2 size={13} />
                              Manage
                            </button>
                            <button
                              onClick={() => {
                                setResetting(user);
                                setNewPassword('');
                                setError('');
                              }}
                              aria-label={`Reset password for ${user.name}`}
                              title="Reset password"
                              className="p-2 text-muted hover:bg-sage hover:text-ink"
                            >
                              <KeyRound size={14} />
                            </button>
                            <button
                              onClick={() => {
                                setDeleting(user);
                                setError('');
                              }}
                              aria-label={`Delete ${user.name}`}
                              title="Delete account"
                              className="p-2 text-muted hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-[10px] leading-6 text-muted">
            Account changes take effect immediately and sign out existing sessions.
          </p>
        </>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {roles.map((r) => (
            <div key={r.id} className="flex flex-col justify-between rounded-sm border border-line bg-white p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-ink">{r.name}</h3>
                      {r.isSystem ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2 py-0.5 text-[10px] font-medium text-muted">
                          <Lock size={10} /> System
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 font-mono text-[10px] text-muted">{r.key}</p>
                  </div>
                  {canManageRoles && r.key !== 'SUPER_ADMIN' ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setError('');
                          setRoleDraft({
                            id: r.id,
                            key: r.key,
                            name: r.name,
                            description: r.description || '',
                            permissions: [...r.permissions],
                            isSystem: r.isSystem,
                          });
                        }}
                        className="p-2 text-muted hover:bg-sage hover:text-ink"
                        title="Edit role & access points"
                      >
                        <Pencil size={14} />
                      </button>
                      {!r.isSystem ? (
                        <button
                          type="button"
                          onClick={() => {
                            setError('');
                            setDeletingRole(r);
                          }}
                          className="p-2 text-muted hover:bg-red-50 hover:text-red-700"
                          title="Delete role"
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                {r.description ? <p className="mt-2 text-xs leading-5 text-muted">{r.description}</p> : null}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {r.permissions.map((perm) => {
                    const label = accessPoints.find((a) => a.key === perm)?.label || perm;
                    return (
                      <span
                        key={perm}
                        className="rounded-sm border border-line bg-canvas/70 px-2 py-0.5 text-[10px] text-ink"
                        title={perm}
                      >
                        {label}
                      </span>
                    );
                  })}
                  {r.permissions.length === 0 ? (
                    <span className="text-[11px] text-muted">No access points assigned</span>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 border-t border-line pt-3 text-[11px] text-muted">
                {r.permissions.length} access point(s)
                {r._count?.users !== undefined && !r.isSystem ? ` · ${r._count.users} assigned user(s)` : ''}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add User Modal */}
      {adding && (
        <Modal title="Make room for someone new." subtitle="ADD TEAM MEMBER" onClose={() => setAdding(false)} busy={busy}>
          <form onSubmit={add} className="space-y-5">
            <Field label="Full name">
              <Input name="name" autoComplete="name" required minLength={2} maxLength={100} autoFocus />
            </Field>
            <Field label="Email address">
              <Input name="email" type="email" autoComplete="off" required maxLength={254} />
            </Field>
            <Field
              label="Initial password"
              hint="At least 8 characters. Share securely and ask them to change it after signing in."
            >
              <Input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
            </Field>
            <Field label="Role & Access">
              <Select value={addRoleChoice} onChange={(e) => setAddRoleChoice(e.target.value)}>
                <option value="ADMIN">Admin (Default Admin Access)</option>
                {customRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.permissions.length} access points)
                  </option>
                ))}
                {isSuperAdmin ? <option value="SUPER_ADMIN">Super Admin (Full Unrestricted Access)</option> : null}
              </Select>
              {canManageRoles ? (
                <button
                  type="button"
                  onClick={() => {
                    setAdding(false);
                    setTab('roles');
                    setError('');
                    setRoleDraft({
                      key: '',
                      name: '',
                      description: '',
                      permissions: ['overview.view', 'products.read'],
                    });
                  }}
                  className="mt-1.5 inline-block text-left text-[11px] font-medium text-brand-teal hover:underline"
                >
                  + Create new custom role
                </button>
              ) : null}
            </Field>
            <Feedback message={error} error />
            <div className="flex justify-end gap-4 border-t border-line pt-5">
              <button disabled={busy} type="button" onClick={() => setAdding(false)} className="rounded-full bg-white px-5 py-2.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50">
                Cancel
              </button>
              <Button type="submit" disabled={busy}>
                {busy ? 'Adding…' : 'Add team member'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit User Modal */}
      {editing && (
        <Modal title={`Manage ${editing.name}.`} subtitle="EDIT ACCOUNT & ACCESS" onClose={() => setEditing(null)} busy={busy}>
          <form onSubmit={update} className="space-y-5">
            <Field label="Full name">
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} required minLength={2} maxLength={100} />
            </Field>
            <Field label="Email address">
              <Input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} required maxLength={254} />
            </Field>
            <Field label="Role & Access">
              <Select value={editRoleChoice} onChange={(e) => setEditRoleChoice(e.target.value)}>
                <option value="ADMIN">Admin (Default Admin Access)</option>
                {customRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.permissions.length} access points)
                  </option>
                ))}
                {isSuperAdmin ? <option value="SUPER_ADMIN">Super Admin (Full Unrestricted Access)</option> : null}
              </Select>
            </Field>
            <Field label="Account status">
              <Select value={isActive ? 'active' : 'inactive'} onChange={(event) => setIsActive(event.target.value === 'active')}>
                <option value="active">Active — allow sign in</option>
                <option value="inactive">Deactivated — block sign in</option>
              </Select>
            </Field>
            <p className="text-xs leading-6 text-muted">Saving account changes signs this person out of all existing sessions.</p>
            <Feedback message={error} error />
            <div className="flex justify-end gap-4 border-t border-line pt-5">
              <button type="button" disabled={busy} onClick={() => setEditing(null)} className="rounded-full bg-white px-5 py-2.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50">
                Cancel
              </button>
              <Button type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Create / Edit Role Modal */}
      {roleDraft && (
        <Modal
          title={roleDraft.id ? `Edit ${roleDraft.name}` : 'Create Custom Role'}
          subtitle="ROLES & ACCESS POINTS"
          onClose={() => setRoleDraft(null)}
          busy={busy}
        >
          <form onSubmit={saveRole} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Role Name" hint="e.g. Merchandiser">
                <Input
                  required
                  value={roleDraft.name}
                  placeholder="Merchandiser"
                  maxLength={60}
                  onChange={(e) =>
                    setRoleDraft({
                      ...roleDraft,
                      name: e.target.value,
                      ...(!roleDraft.id
                        ? { key: e.target.value.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 32) }
                        : {}),
                    })
                  }
                />
              </Field>
              <Field label="Role Key (uppercase)" hint="e.g. MERCHANDISER">
                <Input
                  required
                  disabled={Boolean(roleDraft.isSystem)}
                  value={roleDraft.key}
                  placeholder="MERCHANDISER"
                  maxLength={32}
                  onChange={(e) =>
                    setRoleDraft({
                      ...roleDraft,
                      key: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '_'),
                    })
                  }
                />
              </Field>
            </div>

            <Field label="Description (optional)">
              <Textarea
                rows={2}
                value={roleDraft.description}
                placeholder="What this role is responsible for…"
                onChange={(e) => setRoleDraft({ ...roleDraft, description: e.target.value })}
              />
            </Field>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-ink">
                  Access Points ({roleDraft.permissions.length} selected)
                </p>
                <div className="flex gap-3 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setRoleDraft({ ...roleDraft, permissions: accessPoints.map((a) => a.key) })}
                    className="text-brand-teal hover:underline"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoleDraft({ ...roleDraft, permissions: ['overview.view'] })}
                    className="text-muted hover:text-ink"
                  >
                    Reset minimal
                  </button>
                </div>
              </div>

              <div className="max-h-72 space-y-4 overflow-y-auto border border-line bg-canvas/40 p-4">
                {groupedAccessPoints.map(([group, list]) => (
                  <div key={group}>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.14em] text-muted">{group}</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {list.map((ap) => {
                        const checked = roleDraft.permissions.includes(ap.key);
                        return (
                          <label
                            key={ap.key}
                            className={`flex cursor-pointer items-start gap-2.5 rounded-sm border p-2.5 text-xs transition-colors ${
                              checked ? 'border-brand-teal bg-white font-medium text-ink' : 'border-line bg-white/60 text-muted'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                const next = checked
                                  ? roleDraft.permissions.filter((p) => p !== ap.key)
                                  : [...roleDraft.permissions, ap.key];
                                setRoleDraft({ ...roleDraft, permissions: next });
                              }}
                              className="mt-0.5 size-3.5 shrink-0 accent-[#0E6BA8]"
                            />
                            <span>
                              <span className="block leading-tight">{ap.label}</span>
                              <span className="mt-0.5 block font-mono text-[9px] text-muted">{ap.key}</span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Feedback message={error} error />

            <div className="flex justify-end gap-4 border-t border-line pt-5">
              <button type="button" disabled={busy} onClick={() => setRoleDraft(null)} className="text-xs text-muted">
                Cancel
              </button>
              <Button type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save role'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Role Modal */}
      {deletingRole && (
        <Modal title={`Delete role "${deletingRole.name}"?`} subtitle="DELETE ROLE" onClose={() => setDeletingRole(null)} busy={busy}>
          <div className="space-y-5">
            <p className="text-sm leading-7 text-muted">
              This removes the custom role <strong>{deletingRole.name}</strong> ({deletingRole.key}). Roles with assigned users cannot be deleted until reassigned.
            </p>
            <Feedback message={error} error />
            <div className="flex justify-end gap-4 border-t border-line pt-5">
              <button type="button" disabled={busy} onClick={() => setDeletingRole(null)} className="rounded-full bg-white px-5 py-2.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50">
                Cancel
              </button>
              <Button type="button" variant="danger" disabled={busy} onClick={confirmDeleteRole}>
                {busy ? 'Deleting…' : 'Delete role'}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete User Modal */}
      {deleting && (
        <Modal title={`Remove ${deleting.name}?`} subtitle="DELETE ACCOUNT" onClose={() => setDeleting(null)} busy={busy}>
          <div className="space-y-5">
            <p className="text-sm leading-7 text-muted">
              This permanently removes <strong>{deleting.email}</strong> and signs out all of their active sessions. This action cannot be undone.
            </p>
            <Feedback message={error} error />
            <div className="flex justify-end gap-4 border-t border-line pt-5">
              <button type="button" disabled={busy} onClick={() => setDeleting(null)} className="text-xs text-muted">
                Cancel
              </button>
              <Button type="button" variant="danger" disabled={busy} onClick={remove}>
                {busy ? 'Deleting…' : 'Delete account'}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Reset User Password Modal */}
      {resetting && (
        <Modal title={`Reset password for ${resetting.name}.`} subtitle="RESET PASSWORD" onClose={() => setResetting(null)} busy={busy}>
          <form onSubmit={resetUserPassword} className="space-y-5">
            <p className="text-sm text-muted">{resetting.email}</p>
            <Field label="New password" hint="At least 8 characters. Active sessions for this account will be signed out.">
              <Input
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                autoFocus
              />
            </Field>
            <Feedback message={error} error />
            <div className="flex justify-end gap-4 border-t border-line pt-5">
              <button type="button" disabled={busy} onClick={() => setResetting(null)} className="text-xs text-muted">
                Cancel
              </button>
              <Button type="submit" disabled={busy}>
                {busy ? 'Resetting…' : 'Reset password'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
