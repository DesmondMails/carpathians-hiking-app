-- DropForeignKey
ALTER TABLE "Route" DROP CONSTRAINT "Route_createdByUserId_fkey";

-- DropForeignKey
ALTER TABLE "RoutePoi" DROP CONSTRAINT "RoutePoi_routeId_fkey";

-- AddForeignKey
ALTER TABLE "RoutePoi" ADD CONSTRAINT "RoutePoi_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "Route"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Route" ADD CONSTRAINT "Route_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
