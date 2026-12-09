-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- CreateIndex
CREATE INDEX "Route_title_idx" ON "Route" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Route_region_idx" ON "Route" USING GIN ("region" gin_trgm_ops);

