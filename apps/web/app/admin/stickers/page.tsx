import { redirect } from 'next/navigation';
import { requireUser, serverApi } from '../../../lib/server-api';
import type { Product } from '../../../lib/types';
import { hasPermission } from '../../../lib/rbac';
import { StickerStudio } from '../../../components/sticker-studio';

export default async function StickersPage() {
  const user = await requireUser();
  if (!hasPermission(user, 'stickers.print')) redirect('/admin');
  return <StickerStudio products={await serverApi<Product[]>('admin/products')} />;
}
