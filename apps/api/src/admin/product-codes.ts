import { Prisma, PrismaClient } from '@prisma/client';

export const PRODUCT_PREFIXES: Record<string, string> = {
  BUTTON: 'BUTT',
  ZIPPER: 'ZIP',
  SNAP: 'SNAP',
  ELASTIC: 'ELAS',
  LABEL: 'LABL',
  TAPE: 'TAPE',
  DRAWSTRING: 'CORD',
  HOOK: 'HOOK',
  EYELET: 'EYLT',
  RIVET: 'RIVT',
  BUCKLE: 'BUCK',
  OTHER: 'OTHR',
};

export function formatProductCode(prefix: string, productType: string, sequence: number) {
  const kindCode = prefix.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
  const typeCode = productType.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2);
  return `${kindCode}${typeCode}${String(sequence).padStart(4, '0')}`;
}

export const DEFAULT_ACCESSORY_KINDS: Array<{
  key: string;
  label: string;
  prefix: string;
  types: string[];
  sortOrder: number;
}> = [
  { key: 'BUTTON', label: 'Buttons', prefix: 'BUTT', types: ['FOURHOLE', 'TWOHOLE', 'SHANK', 'COVERED', 'TOGGLE'], sortOrder: 1 },
  { key: 'ZIPPER', label: 'Zippers', prefix: 'ZIP', types: ['METAL', 'COIL', 'INVISIBLE', 'MOLDED'], sortOrder: 2 },
  { key: 'SNAP', label: 'Snap fasteners', prefix: 'SNAP', types: ['PRESS', 'PRONG', 'SEWON'], sortOrder: 3 },
  { key: 'ELASTIC', label: 'Elastics', prefix: 'ELAS', types: ['WOVEN', 'KNITTED', 'BRAIDED'], sortOrder: 4 },
  { key: 'LABEL', label: 'Labels', prefix: 'LABL', types: ['WOVEN', 'PRINTED', 'CARE'], sortOrder: 5 },
  { key: 'TAPE', label: 'Tapes', prefix: 'TAPE', types: ['TWILL', 'GROSGRAIN', 'BINDING'], sortOrder: 6 },
  { key: 'DRAWSTRING', label: 'Drawcords', prefix: 'CORD', types: ['COTTON', 'POLYESTER', 'ROUND'], sortOrder: 7 },
  { key: 'HOOK', label: 'Hooks & eyes', prefix: 'HOOK', types: ['EYE', 'TROUSER'], sortOrder: 8 },
  { key: 'EYELET', label: 'Eyelets', prefix: 'EYLT', types: ['METAL', 'PLASTIC'], sortOrder: 9 },
  { key: 'RIVET', label: 'Rivets', prefix: 'RIVT', types: ['METAL', 'CAP'], sortOrder: 10 },
  { key: 'BUCKLE', label: 'Buckles', prefix: 'BUCK', types: ['METAL', 'PLASTIC'], sortOrder: 11 },
  { key: 'OTHER', label: 'Other accessories', prefix: 'OTHR', types: ['GENERAL'], sortOrder: 12 },
];

export async function ensureDefaultAccessoryKinds(prisma: PrismaClient) {
  const count = await prisma.accessoryKind.count();
  if (count === 0) {
    await prisma.accessoryKind.createMany({ data: DEFAULT_ACCESSORY_KINDS, skipDuplicates: true });
  }
}

export async function reserveProductCode(tx: Prisma.TransactionClient, kind: string, productType: string) {
  const kindRow = await tx.accessoryKind.findUnique({ where: { key: kind } });
  const prefix = kindRow?.prefix || PRODUCT_PREFIXES[kind] || kind.replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'OTH';
  const kindCode = prefix.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
  const typeCode = productType.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2);
  const key = `${kindCode}${typeCode}`;
  // Atomic upsert serializes each series, including its very first allocation.
  const sequence = await tx.productCodeSequence.upsert({
    where: { key },
    create: { key, value: 1 },
    update: { value: { increment: 1 } },
  });
  return formatProductCode(prefix, productType, sequence.value);
}
