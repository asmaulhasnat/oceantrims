import { Prisma, ProductKind } from '@prisma/client';

export const PRODUCT_PREFIXES: Record<ProductKind, string> = {
  BUTTON: 'BUTT', ZIPPER: 'ZIP', SNAP: 'SNAP', ELASTIC: 'ELAS', LABEL: 'LABL',
  TAPE: 'TAPE', DRAWSTRING: 'CORD', HOOK: 'HOOK', EYELET: 'EYLT', RIVET: 'RIVT', BUCKLE: 'BUCK', OTHER: 'OTHR',
};

export async function reserveProductCode(tx: Prisma.TransactionClient, kind: ProductKind, productType: string) {
  const key = `${PRODUCT_PREFIXES[kind]}${productType}`;
  // Atomic upsert serializes each series, including its very first allocation.
  const sequence = await tx.productCodeSequence.upsert({ where: { key }, create: { key, value: 1 }, update: { value: { increment: 1 } } });
  return `${key}${String(sequence.value).padStart(4, '0')}`;
}
