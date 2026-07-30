-- Normaliza images JSONB en campaigns y messages: extrae .url de objetos, mantiene strings

UPDATE campaigns
SET images = (
  SELECT COALESCE(
    jsonb_agg(
      CASE
        WHEN jsonb_typeof(value) = 'object' THEN value->>'url'
        ELSE value #>> '{}'
      END
    ),
    '[]'::jsonb
  )
  FROM jsonb_array_elements(images) AS value
  WHERE value IS NOT NULL
)
WHERE jsonb_typeof(images) = 'array'
  AND images::text LIKE '%"url"%';

UPDATE messages
SET images = (
  SELECT COALESCE(
    jsonb_agg(
      CASE
        WHEN jsonb_typeof(value) = 'object' THEN value->>'url'
        ELSE value #>> '{}'
      END
    ),
    '[]'::jsonb
  )
  FROM jsonb_array_elements(images) AS value
  WHERE value IS NOT NULL
)
WHERE jsonb_typeof(images) = 'array'
  AND images::text LIKE '%"url"%';
