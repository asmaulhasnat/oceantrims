export type Role = 'ADMIN' | 'SUPER_ADMIN';
export type User = { id: string; name: string; email: string; role: Role; isActive: boolean; createdAt: string };
export type ProductKind = 'BUTTON' | 'ZIPPER' | 'SNAP' | 'ELASTIC' | 'LABEL' | 'TAPE' | 'DRAWSTRING' | 'HOOK' | 'EYELET' | 'RIVET' | 'BUCKLE' | 'OTHER';
export type Product = { id: string; name: string; slug: string; description: string; category: string | null; material: string | null; imageUrl: string | null; kind: ProductKind; productType: string; code: string; isSample: boolean; published: boolean; createdAt: string; updatedAt: string };
export type Activity = { id: string; action: string; detail: string; createdAt: string; actor: { name: string } };
export type Overview = { total: number; published: number; drafts: number; categories: number; team?: number; activity: Activity[] };
