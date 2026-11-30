import { requireUser, serverApi } from '../../../lib/server-api';
import type { Product } from '../../../lib/types';
import { ProductLibrary } from '../../../components/product-library';

export default async function AdminProductsPage() {
  await requireUser();
  const products = await serverApi<Product[]>('admin/products');
  return <ProductLibrary initialProducts={products} />;
}
