CREATE TYPE "ProductKind" AS ENUM ('BUTTON', 'ZIPPER', 'SNAP', 'ELASTIC', 'LABEL', 'TAPE', 'DRAWSTRING', 'HOOK', 'EYELET', 'RIVET', 'BUCKLE', 'OTHER');
ALTER TABLE "Product" ADD COLUMN "kind" "ProductKind" NOT NULL DEFAULT 'OTHER', ADD COLUMN "productType" TEXT NOT NULL DEFAULT 'GENERAL', ADD COLUMN "code" TEXT, ADD COLUMN "isSample" BOOLEAN NOT NULL DEFAULT false;
WITH numbered AS (
  SELECT "id", ROW_NUMBER() OVER (ORDER BY "createdAt", "id") AS sequence FROM "Product"
)
UPDATE "Product" SET "code" = 'OTHR+GENERAL+' || CASE WHEN numbered.sequence < 10000 THEN LPAD(numbered.sequence::TEXT, 4, '0') ELSE numbered.sequence::TEXT END
FROM numbered WHERE "Product"."id" = numbered."id";
ALTER TABLE "Product" ALTER COLUMN "code" SET NOT NULL;
CREATE UNIQUE INDEX "Product_code_key" ON "Product"("code");
CREATE TABLE "ProductCodeSequence" ("key" TEXT NOT NULL, "value" INTEGER NOT NULL DEFAULT 0, CONSTRAINT "ProductCodeSequence_pkey" PRIMARY KEY ("key"));
INSERT INTO "ProductCodeSequence" ("key", "value") SELECT 'OTHR+GENERAL', COUNT(*)::INTEGER FROM "Product" HAVING COUNT(*) > 0;
