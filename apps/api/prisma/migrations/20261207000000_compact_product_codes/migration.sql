-- Remove the legacy visual separators while preserving the serial counters.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM (
      SELECT REPLACE("code", '+', '') AS compact_code
      FROM "Product"
      GROUP BY REPLACE("code", '+', '')
      HAVING COUNT(*) > 1
    ) AS collisions
  ) THEN
    RAISE EXCEPTION 'Compacting product codes would create duplicate codes';
  END IF;
END $$;

UPDATE "Product"
SET "code" = REPLACE("code", '+', '')
WHERE POSITION('+' IN "code") > 0;

INSERT INTO "ProductCodeSequence" ("key", "value")
SELECT REPLACE("key", '+', ''), MAX("value")
FROM "ProductCodeSequence"
GROUP BY REPLACE("key", '+', '')
ON CONFLICT ("key") DO UPDATE
SET "value" = GREATEST("ProductCodeSequence"."value", EXCLUDED."value");

DELETE FROM "ProductCodeSequence"
WHERE POSITION('+' IN "key") > 0;
