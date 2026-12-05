BEGIN;

ALTER TABLE "Route" RENAME COLUMN "reviewCount" TO "ratingCount";
ALTER TABLE "Route" ADD COLUMN "ratingAverage" DOUBLE PRECISION;

UPDATE "Route" AS route
SET ("ratingAverage", "ratingCount") = (
    SELECT AVG("rating"), COUNT(*)
    FROM "RouteRating"
    WHERE "routeId" = route."id"
);

CREATE FUNCTION refresh_route_rating_summary() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    affected_route_id TEXT;
BEGIN
    FOR affected_route_id IN
        SELECT DISTINCT route_id
        FROM unnest(ARRAY[
            CASE WHEN TG_OP <> 'INSERT' THEN OLD."routeId" END,
            CASE WHEN TG_OP <> 'DELETE' THEN NEW."routeId" END
        ]) AS affected(route_id)
        WHERE route_id IS NOT NULL
        ORDER BY route_id
    LOOP
        -- Acquire the lock before taking the snapshot for the aggregate.
        PERFORM 1 FROM "Route" WHERE "id" = affected_route_id FOR NO KEY UPDATE;
        IF FOUND THEN
            UPDATE "Route"
            SET ("ratingAverage", "ratingCount") = (
                SELECT AVG("rating"), COUNT(*)
                FROM "RouteRating"
                WHERE "routeId" = affected_route_id
            )
            WHERE "id" = affected_route_id;
        END IF;
    END LOOP;
    RETURN NULL;
END;
$$;

CREATE TRIGGER route_rating_summary
AFTER INSERT OR UPDATE OF "rating", "routeId" OR DELETE ON "RouteRating"
FOR EACH ROW EXECUTE FUNCTION refresh_route_rating_summary();

COMMIT;
