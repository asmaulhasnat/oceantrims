import { PrismaClient, Role } from '@prisma/client';

export const ACCESS_POINTS = [
  { key: 'overview.view', label: 'View Workspace Overview', group: 'General' },
  { key: 'products.read', label: 'View Products & Accessory Kinds', group: 'Catalog' },
  { key: 'products.write', label: 'Create, Edit, Publish & Delete Products', group: 'Catalog' },
  { key: 'kinds.manage', label: 'Manage Accessory Kinds & Product Types', group: 'Catalog' },
  { key: 'stickers.print', label: 'Access Sticker Studio & Print Labels', group: 'Catalog' },
  { key: 'content.manage', label: 'Edit Front Website UI, Texts & Images', group: 'Website & Inquiries' },
  { key: 'inquiries.read', label: 'View Customer & Sample Kit Inquiries', group: 'Website & Inquiries' },
  { key: 'inquiries.manage', label: 'Update Inquiry Status, Notes & Delete', group: 'Website & Inquiries' },
  { key: 'users.read', label: 'View Team Members & Roles', group: 'Users & RBAC' },
  { key: 'users.manage', label: 'Create, Edit, Reset & Delete Admin Users', group: 'Users & RBAC' },
  { key: 'roles.manage', label: 'Create, Edit & Delete Custom Roles & Access Points', group: 'Users & RBAC' },
] as const;

export type AccessPointKey = (typeof ACCESS_POINTS)[number]['key'];

export const ALL_PERMISSIONS: string[] = ACCESS_POINTS.map((p) => p.key);

export const DEFAULT_ADMIN_PERMISSIONS: string[] = [...ALL_PERMISSIONS];

export async function ensureDefaultRoles(prisma: PrismaClient) {
  const count = await prisma.customRole.count();
  if (count > 0) return;

  await prisma.customRole.createMany({
    data: [
      {
        key: 'SUPER_ADMIN',
        name: 'Super Admin',
        description: 'Unrestricted workspace access including Super Admin account management.',
        permissions: ALL_PERMISSIONS,
        isSystem: true,
      },
      {
        key: 'ADMIN',
        name: 'Admin',
        description: 'Full operational access across catalog, site content, inquiries, users, and custom roles.',
        permissions: DEFAULT_ADMIN_PERMISSIONS,
        isSystem: true,
      },
    ],
    skipDuplicates: true,
  });
}

export async function resolveUserPermissions(
  prisma: PrismaClient,
  user: { role: Role; customRole?: { permissions: string[] } | null },
): Promise<string[]> {
  if (user.role === Role.SUPER_ADMIN) {
    return ALL_PERMISSIONS;
  }
  if (user.customRole) {
    return user.customRole.permissions;
  }
  const adminRole = await prisma.customRole.findUnique({ where: { key: 'ADMIN' } });
  return adminRole?.permissions ?? DEFAULT_ADMIN_PERMISSIONS;
}
