-- Product codes use: first 3 kind-prefix characters + first 2 product-type characters + serial.
BEGIN;

CREATE TEMP TABLE "ProductCodeMigration" ON COMMIT DROP AS
WITH ranked AS (
  SELECT
    p."id",
    left(upper(regexp_replace(coalesce(k."prefix", p."kind"), '[^A-Z0-9]', '', 'g')), 3) AS kind_code,
    left(upper(regexp_replace(p."productType", '[^A-Z0-9]', '', 'g')), 2) AS type_code,
    row_number() OVER (
      PARTITION BY
        left(upper(regexp_replace(coalesce(k."prefix", p."kind"), '[^A-Z0-9]', '', 'g')), 3),
        left(upper(regexp_replace(p."productType", '[^A-Z0-9]', '', 'g')), 2)
      ORDER BY p."createdAt", p."id"
    ) AS serial
  FROM "Product" p
  LEFT JOIN "AccessoryKind" k ON k."key" = p."kind"
)
SELECT "id", kind_code || type_code || lpad(serial::text, 4, '0') AS code, kind_code || type_code AS sequence_key, serial
FROM ranked;

-- Avoid transient collisions while replacing the unique codes.
UPDATE "Product" SET "code" = '__CODE_MIGRATION__' || "id";
UPDATE "Product" p
SET "code" = m."code"
FROM "ProductCodeMigration" m
WHERE p."id" = m."id";

CREATE TEMP TABLE "NewProductCodeSequence" ON COMMIT DROP AS
WITH mapped_old AS (
  SELECT
    left(upper(regexp_replace(k."prefix", '[^A-Z0-9]', '', 'g')), 3)
      || left(upper(regexp_replace(substring(s."key" from length(k."prefix") + 1), '[^A-Z0-9]', '', 'g')), 2) AS key,
    s."value"
  FROM "ProductCodeSequence" s
  JOIN LATERAL (
    SELECT "prefix"
    FROM "AccessoryKind"
    WHERE s."key" LIKE "prefix" || '%'
    ORDER BY length("prefix") DESC
    LIMIT 1
  ) k ON true
), existing_max AS (
  SELECT key, max(value) AS value FROM mapped_old GROUP BY key
), used_max AS (
  SELECT sequence_key AS key, max(serial)::integer AS value
  FROM "ProductCodeMigration"
  GROUP BY sequence_key
)
SELECT key, max(value) AS value
FROM (
  SELECT * FROM existing_max
  UNION ALL
  SELECT * FROM used_max
) values_by_key
GROUP BY key;

DELETE FROM "ProductCodeSequence";
INSERT INTO "ProductCodeSequence" ("key", "value")
SELECT key, value FROM "NewProductCodeSequence";

COMMIT;
