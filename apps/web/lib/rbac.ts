import type { User } from './types';

export interface AccessPointDef {
  key: string;
  label: string;
  group: string;
}

export const ACCESS_POINTS: AccessPointDef[] = [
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
];

export function hasPermission(user: Pick<User, 'role' | 'permissions'>, permission?: string): boolean {
  if (!permission) return true;
  if (user.role === 'SUPER_ADMIN') return true;
  return Array.isArray(user.permissions) && user.permissions.includes(permission);
}
