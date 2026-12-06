ALTER TABLE "Product"
ADD COLUMN "imageUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

UPDATE "Product"
SET "imageUrls" = ARRAY["imageUrl"]::TEXT[]
WHERE "imageUrl" IS NOT NULL AND "imageUrl" <> '';
