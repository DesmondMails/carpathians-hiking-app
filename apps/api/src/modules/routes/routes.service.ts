import { randomUUID } from 'node:crypto';

import {
  EditableRoute,
  PresignedUrlResponse,
  RouteDetails,
  RoutePoisResponse,
  RouteDraftPreview,
  RoutePoiEnrichmentStatusOptions,
  RouteListItem,
  DEFAULT_LIMIT,
  DEFAULT_OFFSET,
  MyRoutesStatistic,
  RoutesMapResponse,
} from '@hiking/shared';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { RouteListRowWithSaveState } from 'src/common/types';
import { asStartCoordinates } from 'src/common/utils/json-guards';
import {
  RouteWithPois,
  toEditableRoute,
  toRoutePoiView,
  toRouteCreateInput,
  toRouteView,
} from 'src/modules/routes/mappers';
import {
  Prisma,
  Route,
  RouteImageStatus,
  RouteDraft,
  RouteImage,
  User,
} from 'src/prisma/generated/client';
import { PrismaService } from 'src/prisma/prisma.service';

import {
  MAP_ROUTES_LIMIT,
  ROUTE_LINE_SIMPLIFY_TOLERANCE_DEG,
  ROUTE_LIST_SELECT,
} from './constants';
import { CompleteRouteImageUploadDto } from './dto/complete-route-image-upload.dto';
import { CreateRouteImagePresignedDto } from './dto/create-route-image-presigned.dto';
import { CreateRouteDto } from './dto/create-route.dto';
import { GetMyRoutesDto } from './dto/get-my-routes.dto';
import { RoutesMapQueryDto } from './dto/routes-map-query.dto';
import { SearchRouteQueryDto } from './dto/search-route-query.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import { toRoutePoisResponse } from './mappers/route-view.mapper';
import { toRoutesMapResponse } from './mappers/routes-map.mapper';
import { calculateDerivedRouteValues } from './utils/calculate-derived-route-values';
import { buildRouteTextSearchWhere } from './utils/route-text-search';
import {
  intersectIds,
  RouteFilterQuery,
  RoutesMapBbox,
  toRoutesMapBbox,
} from './utils/routes-map-query';
import { PoiEnrichmentService } from '../poi-enrichment/poi-enrichment.service';
import { FinalizeRouteDraftDto } from '../routes-draft/dto/finalize-route-draft.dto';
import { StorageService } from '../storage/storage.service';
import { selectFeaturedRoutePois } from './mappers/featured-route-pois';

@Injectable()
export class RoutesService {
  private readonly logger = new Logger(RoutesService.name);

  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
    private poiEnrichmentService: PoiEnrichmentService,
  ) {}

  async createRoute(
    userId: string,
    createRouteDto: CreateRouteDto,
  ): Promise<Route> {
    return this.prisma.route.create({
      data: {
        ...createRouteDto,
        createdByUserId: userId,
      },
    });
  }

  async updateRoute(
    routeId: string,
    userId: string,
    updateRouteDto: UpdateRouteDto,
  ): Promise<Route> {
    await this.findOwnedRouteById(routeId, userId);

    return this.prisma.route.update({
      where: { id: routeId },
      data: updateRouteDto,
    });
  }

  async getEditableRoute(
    routeId: string,
    userId: string,
  ): Promise<EditableRoute> {
    const route = await this.findOwnedRouteWithImagesById(routeId, userId);
    const imageUrls = await Promise.all(
      route.images.map((image) => this.resolveImageUrl(image.storageKey)),
    );

    return toEditableRoute(route, imageUrls);
  }

  async findOwnedRouteById(routeId: string, userId: string): Promise<Route> {
    const route = await this.findRouteById(routeId);

    this.checkRouteOwnership(route, userId);

    return route;
  }

  async getRouteDetails(
    routeId: string,
    userId: string,
  ): Promise<RouteDetails> {
    const { createdByUser, savedRoutes, ratings, ...route } =
      await this.findRouteWithAuthorById(routeId, userId);

    const imagesOrdered =
      route.coverImageId != null
        ? [
            ...route.images.filter((img) => img.id === route.coverImageId),
            ...route.images.filter((img) => img.id !== route.coverImageId),
          ]
        : route.images;

    const imageUrls = await Promise.all(
      imagesOrdered.map((image) => this.resolveImageUrl(image.storageKey)),
    );

    const coverImageUrl = await this.resolveCoverImageUrl(route);

    return toRouteView(
      route,
      createdByUser,
      {
        coverImageUrl,
        imageUrls,
      },
      savedRoutes.length > 0,
      ratings[0]?.rating ?? null,
    );
  }

  async getRoutePois(routeId: string): Promise<RoutePoisResponse> {
    const route = await this.findRouteWithPoisById(routeId);

    return toRoutePoisResponse(route);
  }

  async getFeaturedRoutePois(routeId: string): Promise<RoutePoisResponse> {
    const enrichment =
      await this.poiEnrichmentService.getRoutePoiEnrichmentState(routeId);

    if (enrichment.status !== RoutePoiEnrichmentStatusOptions.READY) {
      return {
        ...enrichment,
        poiMarkers: [],
      };
    }

    const route = await this.findRouteWithPoisById(routeId);

    const featuredPois = selectFeaturedRoutePois(
      route.routePois,
      route.distanceM,
    ).map(toRoutePoiView);

    return {
      status: route.poiEnrichmentStatus,
      poiEnrichedFailedAt: route.poiEnrichedFailedAt?.toISOString() ?? null,
      poiMarkers: featuredPois,
    };
  }

  async scheduleRoutePoiEnrichment(routeId: string): Promise<void> {
    await this.poiEnrichmentService.scheduleRoutePoiEnrichment(routeId);
  }

  async getAllRoutes(
    userId: string,
    searchQuery?: SearchRouteQueryDto,
  ): Promise<RouteListItem[]> {
    this.checkDistanceOrThrowErr(searchQuery);

    const routes = await this.selectFilteredRoutes(userId, searchQuery);

    return this.toRouteListItems(routes);
  }

  async getRoutesMap(query: RoutesMapQueryDto): Promise<RoutesMapResponse> {
    this.checkDistanceOrThrowErr(query);
    const bbox = toRoutesMapBbox(query);

    const [nearbyIds, bboxIds] = await Promise.all([
      this.findNearbyIdsForQuery(query),
      bbox ? this.searchRouteIdsInBbox(bbox) : undefined,
    ]);

    const restrictToIds = intersectIds(nearbyIds, bboxIds);

    // One extra row tells us whether the result was cut at the limit
    const rows = await this.prisma.route.findMany({
      where: this.buildFilteredRoutesWhere(query, restrictToIds),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: MAP_ROUTES_LIMIT + 1,
      select: {
        id: true,
        title: true,
        region: true,
        difficulty: true,
        distanceM: true,
        elevationGainM: true,
        durationH: true,
        ratingAverage: true,
        ratingCount: true,
      },
    });

    const isTruncated = rows.length > MAP_ROUTES_LIMIT;
    const routes = rows.slice(0, MAP_ROUTES_LIMIT);
    const lines = await this.selectRouteLines(routes.map((r) => r.id));

    return toRoutesMapResponse(routes, lines, isTruncated);
  }

  async toRouteListItems(
    routes: RouteListRowWithSaveState[],
  ): Promise<RouteListItem[]> {
    return Promise.all(
      routes.map(async ({ ratingAverage, ratingCount, ...route }) => ({
        ...route,
        coverImageUrl: await this.resolveCoverImageUrl(route),
        coverImageThumbhash: this.findCoverImage(route)?.thumbhash ?? null,
        createdAt: route.createdAt.toISOString(),
        updatedAt: route.updatedAt.toISOString(),
        rating: ratingAverage ?? 0,
        reviewCount: ratingCount,
      })),
    );
  }

  async deleteRoute(routeId: string, userId: string): Promise<void> {
    await this.findOwnedRouteById(routeId, userId);

    await this.prisma.route.delete({
      where: { id: routeId },
    });
  }

  async createRouteImagePresignedUrl(
    routeId: string,
    userId: string,
    createRouteImagePresignedDto: CreateRouteImagePresignedDto,
  ): Promise<PresignedUrlResponse> {
    await this.findOwnedRouteById(routeId, userId);

    const imageId = randomUUID();
    const extension = createRouteImagePresignedDto.fileName.split('.').pop()!;
    const storageKey = this.storageService.buildRouteImageKey(
      routeId,
      imageId,
      extension,
    );

    const uploadUrl = await this.storageService.createPresignedUploadUrl({
      key: storageKey,
      contentType: createRouteImagePresignedDto.contentType,
    });

    return {
      uploadUrl,
      imageId,
      storageKey,
    };
  }

  async completeRouteImageUpload(
    routeId: string,
    userId: string,
    completeRouteImageUploadDto: CompleteRouteImageUploadDto,
  ): Promise<void> {
    await this.findOwnedRouteById(routeId, userId);

    const { imageId, storageKey, thumbhash } = completeRouteImageUploadDto;
    const isValidKey = storageKey.startsWith(`routes/${routeId}/images/`);

    if (!isValidKey) {
      throw new BadRequestException('Неправильний storage key');
    }

    const sortOrder =
      completeRouteImageUploadDto.sortOrder ??
      (await this.getNextRouteImageSortOrder(routeId));

    const data: Prisma.RouteImageUncheckedCreateInput = {
      id: imageId,
      routeId,
      storageKey,
      thumbhash,
      sortOrder,
      status: RouteImageStatus.APPROVED,
      uploadedByUserId: userId,
    };

    await this.prisma.$transaction(async (tx) => {
      await tx.routeImage.create({ data });

      const route = await tx.route.findUnique({
        where: { id: routeId },
        select: { coverImageId: true },
      });

      if (!route?.coverImageId) {
        await tx.route.update({
          where: { id: routeId },
          data: { coverImageId: imageId },
        });
      }
    });
  }

  async setRouteCover(
    routeId: string,
    imageId: string,
    userId: string,
  ): Promise<void> {
    await this.findOwnedRouteById(routeId, userId);
    await this.findRouteImageOrThrow(routeId, imageId);

    await this.prisma.route.update({
      where: { id: routeId },
      data: { coverImageId: imageId },
    });
  }

  async deleteRouteImage(
    routeId: string,
    imageId: string,
    userId: string,
  ): Promise<void> {
    const route = await this.findOwnedRouteById(routeId, userId);
    const image = await this.findRouteImageOrThrow(routeId, imageId);

    await this.storageService.deleteObject(image.storageKey);

    await this.prisma.$transaction(async (tx) => {
      await tx.routeImage.delete({
        where: { id: imageId },
      });

      if (route.coverImageId !== imageId) {
        return;
      }

      const nextCover = await tx.routeImage.findFirst({
        where: { routeId },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      });

      await tx.route.update({
        where: { id: routeId },
        data: { coverImageId: nextCover?.id ?? null },
      });
    });
  }

  async createRouteFromDraft(
    tx: Prisma.TransactionClient,
    draftRoute: RouteDraft,
    preview: RouteDraftPreview,
    finalizeRouteDto: FinalizeRouteDraftDto,
  ): Promise<Route> {
    const derived = calculateDerivedRouteValues(preview, finalizeRouteDto);
    const data = toRouteCreateInput(
      draftRoute,
      preview,
      finalizeRouteDto,
      derived,
    );

    const route = await tx.route.create({
      data,
    });

    await this.setStartPoint(tx, route);
    await this.setRouteLine(tx, route.id);

    return route;
  }

  async getGpxUrl(routeId: string): Promise<string> {
    const route = await this.findRouteById(routeId);

    if (!route.gpxStorageKey) {
      throw new NotFoundException('GPX-файл не знайдено');
    }

    return this.storageService.createPresignedDownloadUrl({
      key: route.gpxStorageKey,
    });
  }

  async reEnrichRoutePois(routeId: string, userId: string): Promise<void> {
    const route = await this.findOwnedRouteById(routeId, userId);

    if (route.poiEnrichmentStatus !== RoutePoiEnrichmentStatusOptions.FAILED) {
      throw new BadRequestException('Маршрут не має статусу READY');
    }

    const enRichFailedLessThan10MinutesAgo =
      route.poiEnrichedFailedAt &&
      route.poiEnrichedFailedAt.getTime() > Date.now() - 10 * 60 * 1000;

    if (enRichFailedLessThan10MinutesAgo) {
      throw new BadRequestException(
        'Yе можна  менше шукати точки менш ніж через 10 хвилин після помилки',
      );
    }

    await this.poiEnrichmentService.scheduleRoutePoiEnrichment(routeId);
  }

  async getMyRoutes(
    userId: string,
    searchQuery?: GetMyRoutesDto,
  ): Promise<RouteListItem[]> {
    const { limit = DEFAULT_LIMIT, offset = DEFAULT_OFFSET } =
      searchQuery ?? {};

    const myRoutes = await this.prisma.route.findMany({
      where: {
        status: 'PUBLISHED',
        createdByUserId: userId,
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        ...ROUTE_LIST_SELECT,
        savedRoutes: {
          where: { userId },
          select: { userId: true },
        },
      },
      take: limit,
      skip: offset,
    });

    const routesWithSaved = myRoutes.map(({ savedRoutes, ...route }) => ({
      ...route,
      isSaved: savedRoutes.length > 0,
    }));

    return this.toRouteListItems(routesWithSaved);
  }

  // Same filter as getMyRoutes, so the header counts exactly what the list pages through
  async getMyRoutesStat(userId: string): Promise<MyRoutesStatistic> {
    const { _sum, _count } = await this.prisma.route.aggregate({
      where: {
        status: 'PUBLISHED',
        createdByUserId: userId,
      },
      _sum: {
        distanceM: true,
        elevationGainM: true,
      },
      _count: true,
    });

    return {
      routesCount: _count,
      routesLengthSumM: _sum.distanceM,
      routesElevationSumM: _sum.elevationGainM,
    };
  }

  private findRouteById(routeId: string): Promise<Route> {
    const request = this.prisma.route.findUnique({ where: { id: routeId } });

    return this.findRouteOrThrow(request);
  }

  private async findOwnedRouteWithImagesById(
    routeId: string,
    userId: string,
  ): Promise<Route & { images: RouteImage[] }> {
    const route = await this.findRouteWithImagesById(routeId);

    this.checkRouteOwnership(route, userId);

    return route;
  }

  private findRouteWithAuthorById(
    routeId: string,
    userId: string,
  ): Promise<
    Route & {
      createdByUser: User;
      images: RouteImage[];
      savedRoutes: { userId: string }[];
      ratings: { rating: number }[];
    }
  > {
    const request = this.prisma.route.findUnique({
      where: { id: routeId },
      include: {
        createdByUser: true,
        images: {
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        },
        // Only the current user's row: tells whether they saved this route
        savedRoutes: {
          where: { userId },
          select: { userId: true },
        },
        ratings: {
          where: { userId },
          select: { rating: true },
        },
      },
    });

    return this.findRouteOrThrow(request);
  }

  private findRouteWithImagesById(
    routeId: string,
  ): Promise<Route & { images: RouteImage[] }> {
    const request = this.prisma.route.findUnique({
      where: { id: routeId },
      include: {
        images: {
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        },
      },
    });

    return this.findRouteOrThrow(request);
  }

  private findRouteWithPoisById(routeId: string): Promise<RouteWithPois> {
    const request = this.prisma.route.findUnique({
      where: { id: routeId },
      include: {
        routePois: {
          include: { source: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return this.findRouteOrThrow(request);
  }

  private async findRouteOrThrow<T>(query: PromiseLike<T | null>): Promise<T> {
    const route = await query;

    if (!route) {
      throw new NotFoundException('Маршрут не знайдено');
    }

    return route;
  }

  private checkRouteOwnership(route: Route, userId: string): void {
    if (route.createdByUserId !== userId) {
      throw new ForbiddenException('Ви не маєте доступу до цього маршруту');
    }
  }

  private async findRouteImageOrThrow(
    routeId: string,
    imageId: string,
  ): Promise<RouteImage> {
    const image = await this.prisma.routeImage.findFirst({
      where: {
        id: imageId,
        routeId,
      },
    });

    if (!image) {
      throw new NotFoundException('Зображення не знайдено');
    }

    return image;
  }

  private async getNextRouteImageSortOrder(routeId: string): Promise<number> {
    const lastImage = await this.prisma.routeImage.findFirst({
      where: { routeId },
      orderBy: [{ sortOrder: 'desc' }, { createdAt: 'desc' }],
    });

    return lastImage ? lastImage.sortOrder + 1 : 0;
  }

  private findCoverImage(route: {
    coverImageId: string | null;
    images: RouteImage[];
  }): RouteImage | undefined {
    if (!route.coverImageId) {
      return undefined;
    }

    return route.images.find((image) => image.id === route.coverImageId);
  }

  private async resolveCoverImageUrl(route: {
    coverImageId: string | null;
    images: RouteImage[];
  }): Promise<string | null> {
    const coverImage = this.findCoverImage(route);

    return coverImage ? this.resolveImageUrl(coverImage.storageKey) : null;
  }

  private async resolveImageUrl(storageKey: string): Promise<string> {
    return (
      this.storageService.getPublicUrl(storageKey) ??
      this.storageService.createPresignedDownloadUrl({
        key: storageKey,
      })
    );
  }

  private checkDistanceOrThrowErr(searchQuery?: RouteFilterQuery): void {
    const from = searchQuery?.distanceFromM;
    const to = searchQuery?.distanceToM;

    if (from === undefined || to === undefined) {
      return;
    }

    if (from > to) {
      throw new BadRequestException('Нижня межа має бути меншою, аніж верхня');
    }
  }

  private async selectFilteredRoutes(
    userId: string,
    searchQuery?: SearchRouteQueryDto,
  ): Promise<RouteListRowWithSaveState[]> {
    const { limit = DEFAULT_LIMIT, offset = DEFAULT_OFFSET } =
      searchQuery ?? {};

    const nearbyIds = await this.findNearbyIdsForQuery(searchQuery);

    const routes = await this.prisma.route.findMany({
      where: this.buildFilteredRoutesWhere(searchQuery, nearbyIds),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit,
      skip: offset,
      select: {
        ...ROUTE_LIST_SELECT,
        savedRoutes: {
          where: { userId },
          select: { userId: true },
        },
      },
    });

    return routes.map(({ savedRoutes, ...route }) => ({
      ...route,
      isSaved: savedRoutes.length > 0,
    }));
  }

  private async findNearbyIdsForQuery(
    filters?: RouteFilterQuery,
  ): Promise<string[] | undefined> {
    const { radiusM, longitude, latitude } = filters ?? {};

    const isNearMeSearch =
      radiusM != null && longitude != null && latitude != null;

    return isNearMeSearch
      ? this.searchNearbyRoutes(longitude, latitude, radiusM)
      : undefined;
  }

  // Shared by the routes list and the routes map, so both apply the same filters.
  private buildFilteredRoutesWhere(
    filters: RouteFilterQuery | undefined,
    restrictToIds: string[] | undefined,
  ): Prisma.RouteWhereInput {
    return {
      id: restrictToIds ? { in: restrictToIds } : undefined,
      status: 'PUBLISHED',
      difficulty: filters?.difficulty?.length
        ? {
            in: filters?.difficulty,
          }
        : undefined,
      distanceM: {
        gte:
          filters?.distanceFromM !== undefined
            ? filters?.distanceFromM
            : undefined,
        lte: filters?.distanceToM ? filters?.distanceToM : undefined,
      },
      elevationGainM: {
        lte: filters?.maxElevationGainM,
      },
      durationH: {
        lte: filters?.maxDurationH,
      },
      ratingAverage:
        filters?.minRating == null ? undefined : { gte: filters.minRating },
      OR: buildRouteTextSearchWhere(filters?.searchText),
    };
  }

  private async setStartPoint(
    tx: Prisma.TransactionClient,
    route: Pick<Route, 'id' | 'routeCoordinatesJson'>,
  ): Promise<void> {
    const start = asStartCoordinates(route.routeCoordinatesJson);

    if (!start) return;

    await tx.$executeRaw`
      UPDATE "Route"
      SET "startPoint" = ST_SetSRID(ST_MakePoint(${start.longitude}, ${start.latitude}), 4326)::geography
      WHERE id = ${route.id}
    `;
  }

  /**
   * Builds the simplified map line from the route's own routeCoordinatesJson.
   * Must stay in sync with the backfill in the 20261214160000_route_line migration.
   * Invalid points are skipped; with fewer than 2 valid points routeLine stays NULL.
   */
  private async setRouteLine(
    tx: Prisma.TransactionClient,
    routeId: string,
  ): Promise<void> {
    await tx.$executeRaw`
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
            ${ROUTE_LINE_SIMPLIFY_TOLERANCE_DEG}::float8
          )::geography AS geom
        FROM "Route" src
        CROSS JOIN LATERAL jsonb_array_elements(
          CASE WHEN jsonb_typeof(src."routeCoordinatesJson") = 'array'
            THEN src."routeCoordinatesJson" ELSE '[]'::jsonb END
        ) WITH ORDINALITY AS pt(c, ord)
        WHERE src.id = ${routeId}
          AND jsonb_typeof(pt.c->'latitude') = 'number'
          AND jsonb_typeof(pt.c->'longitude') = 'number'
          AND (pt.c->>'latitude')::float8 BETWEEN -90 AND 90
          AND (pt.c->>'longitude')::float8 BETWEEN -180 AND 180
        GROUP BY src.id
        HAVING count(*) >= 2
      ) line
      WHERE r.id = line.id
    `;
  }

  private async searchRouteIdsInBbox(bbox: RoutesMapBbox): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id
      FROM "Route"
      WHERE "status" = 'PUBLISHED'
        AND "routeLine" IS NOT NULL
        AND ST_Intersects(
          "routeLine",
          ST_MakeEnvelope(${bbox.minLng}, ${bbox.minLat}, ${bbox.maxLng}, ${bbox.maxLat}, 4326)::geography
        )
    `;

    return rows.map((row) => row.id);
  }

  private async selectRouteLines(
    routeIds: string[],
  ): Promise<Map<string, string>> {
    if (!routeIds.length) return new Map();

    // 5 decimal places is about 1 m: enough for drawing, and a smaller payload
    const rows = await this.prisma.$queryRaw<
      { id: string; geometry: string | null }[]
    >`
      SELECT id, ST_AsGeoJSON("routeLine", 5)::text AS geometry
      FROM "Route"
      WHERE id = ANY(${routeIds}) AND "routeLine" IS NOT NULL
    `;

    return new Map(
      rows.flatMap((row) =>
        row.geometry ? [[row.id, row.geometry] as const] : [],
      ),
    );
  }

  async searchNearbyRoutes(
    longitude: number,
    latitude: number,
    radiusM: number,
  ): Promise<string[]> {
    const nearRoutes = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id
      FROM "Route"
      WHERE "status" = 'PUBLISHED' AND
      ST_DWithin(
        "startPoint",
        ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
        ${radiusM}
      )
      ORDER BY "startPoint" <-> ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography
      `;

    return nearRoutes.map((row) => row.id);
  }
}
