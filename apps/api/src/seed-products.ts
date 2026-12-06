import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { PrismaService } from './prisma.service';
import { reserveProductCode } from './admin/product-codes';

interface SeedProduct {
  slug: string;
  name: string;
  category: string;
  kind: string;
  productType: string;
  material: string;
  description: string;
  imageUrl: string;
}

async function main() {
  const dataPath = path.resolve(__dirname, '../../../data/products.json');
  const products: SeedProduct[] = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  const prisma = new PrismaService();
  try {
    // Remove old illustrative SVG sample records if present so the live catalog reflects real products.
    await prisma.product.deleteMany({ where: { isSample: true, slug: { startsWith: 'sample-' } } });

    let created = 0;
    let updated = 0;
    for (const item of products) {
      await prisma.$transaction(async tx => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(812674)`;
        const existing = await tx.product.findUnique({ where: { slug: item.slug } });
        if (existing) {
          await tx.product.update({
            where: { slug: item.slug },
            data: {
              name: item.name,
              category: item.category,
              kind: item.kind,
              productType: item.productType,
              material: item.material,
              description: item.description,
              imageUrl: item.imageUrl,
              imageUrls: item.imageUrl ? [item.imageUrl] : [],
              published: true,
              isSample: false,
            },
          });
          updated += 1;
          return;
        }
        const code = await reserveProductCode(tx, item.kind, item.productType);
        await tx.product.create({
          data: {
            slug: item.slug,
            name: item.name,
            category: item.category,
            kind: item.kind,
            productType: item.productType,
            material: item.material,
            description: item.description,
            imageUrl: item.imageUrl,
            imageUrls: item.imageUrl ? [item.imageUrl] : [],
            code,
            published: true,
            isSample: false,
          },
        });
        created += 1;
      });
    }
    console.log(`Processed ${products.length} products (${created} created, ${updated} updated).`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : 'Product seed failed');
  process.exitCode = 1;
});
