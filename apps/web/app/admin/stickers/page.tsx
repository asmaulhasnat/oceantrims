import { requireUser, serverApi } from '../../../lib/server-api';
import type { Product } from '../../../lib/types';
import { StickerStudio } from '../../../components/sticker-studio';

export default async function StickersPage() {
  await requireUser();
  return <StickerStudio products={await serverApi<Product[]>('admin/products')} />;
}
