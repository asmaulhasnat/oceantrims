import { redirect } from 'next/navigation';
import { requireUser, serverApi } from '../../../lib/server-api';
import type { AccessoryKind, Product } from '../../../lib/types';
import { hasPermission } from '../../../lib/rbac';
import { ProductLibrary } from '../../../components/product-library';

export default async function AdminProductsPage() {
  const user = await requireUser();
  if (!hasPermission(user, 'products.read')) redirect('/admin');
  const [products, kinds] = await Promise.all([
    serverApi<Product[]>('admin/products'),
    serverApi<AccessoryKind[]>('admin/accessory-kinds'),
  ]);
  return <ProductLibrary initialProducts={products} initialKinds={kinds} />;
}
