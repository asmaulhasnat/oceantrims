UPDATE "SiteSetting"
SET "value" = jsonb_set(
  "value",
  '{contactPage,email}',
  to_jsonb('nayeim@ocean-trims.com'::text),
  false
)
WHERE "key" = 'front_ui'
  AND "value" #>> '{contactPage,email}' = 'hrd@oceantrims.com';
