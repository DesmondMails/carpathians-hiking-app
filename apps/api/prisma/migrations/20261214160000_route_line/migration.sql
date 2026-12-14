-- AlterTable
ALTER TABLE "Route" ADD COLUMN     "routeLine" geography(LineString, 4326);

-- CreateIndex
CREATE INDEX "Route_routeLine_idx" ON "Route" USING GIST ("routeLine");

-- Backfill: build a simplified line from the stored coordinates.
-- Must stay in sync with RoutesService.setRouteLine (same tolerance and filters).
-- 0.0001 degrees is about 7-11 m in the Carpathians: invisible on an overview map.
UPDATE "Route" r
SET "routeLine" = line.geom
FROM (
  SELECT
    src.id,
    ST_SimplifyPreserveTopology(
      ST_SetSRID(
        ST_MakeLine(
          ST_MakePoint((pt.c->>'longitude')::float8, (pt.c->>'latitude')::float8)
          ORDER BY pt.ord
        ),
        4326
      ),
      0.0001
    )::geography AS geom
  FROM "Route" src
  CROSS JOIN LATERAL jsonb_array_elements(
    CASE WHEN jsonb_typeof(src."routeCoordinatesJson") = 'array'
      THEN src."routeCoordinatesJson" ELSE '[]'::jsonb END
  ) WITH ORDINALITY AS pt(c, ord)
  WHERE jsonb_typeof(pt.c->'latitude') = 'number'
    AND jsonb_typeof(pt.c->'longitude') = 'number'
    AND (pt.c->>'latitude')::float8 BETWEEN -90 AND 90
    AND (pt.c->>'longitude')::float8 BETWEEN -180 AND 180
  GROUP BY src.id
  HAVING count(*) >= 2
) line
WHERE r.id = line.id;
