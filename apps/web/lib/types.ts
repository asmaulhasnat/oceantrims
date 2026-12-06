export type Role = 'ADMIN' | 'SUPER_ADMIN';
export type CustomRole = {
  id: string;
  key: string;
  name: string;
  description: string | null;
  permissions: string[];
  isSystem: boolean;
  _count?: { users: number };
};
export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  customRoleId?: string | null;
  customRole?: { id: string; key: string; name: string; permissions: string[] } | null;
  permissions?: string[];
  isActive: boolean;
  createdAt: string;
};
export type ProductKind = string;
export type AccessoryKind = { id: string; key: string; label: string; prefix: string; types: string[]; sortOrder: number };
export type Product = { id: string; name: string; slug: string; description: string; category: string | null; material: string | null; size: string | null; weight: string | null; imageUrl: string | null; imageUrls: string[]; kind: ProductKind; productType: string; code: string; isSample: boolean; published: boolean; createdAt: string; updatedAt: string };
export type Activity = { id: string; action: string; detail: string; createdAt: string; actor: { name: string } };
export type Overview = { total: number; published: number; drafts: number; categories: number; team?: number; activity: Activity[] };
