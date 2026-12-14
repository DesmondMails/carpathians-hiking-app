import {
  DEFAULT_LIMIT,
  DEFAULT_OFFSET,
  type MyRatingsStatistic,
  type RouteListItem,
  type RouteRatingSummary,
} from '@hiking/shared';
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from 'src/prisma/prisma.service';

import { ROUTE_LIST_SELECT } from './constants';
import { GetMyRoutesDto } from './dto/get-my-routes.dto';
import { RateRouteDto } from './dto/rate-route.dto';
import { RoutesService } from './routes.service';

@Injectable()
export class RateRoutesService {
  constructor(
    private prisma: PrismaService,
    private routesService: RoutesService,
  ) {}

  async getMyRatedRoutes(
    userId: string,
    searchQuery?: GetMyRoutesDto,
  ): Promise<RouteListItem[]> {
    const { limit = DEFAULT_LIMIT, offset = DEFAULT_OFFSET } =
      searchQuery ?? {};

    const ratings = await this.prisma.routeRating.findMany({
      where: {
        userId,
        route: { status: 'PUBLISHED' },
      },
      // Most recently rated or re-rated first; routeId keeps paging stable
      orderBy: [{ updatedAt: 'desc' }, { routeId: 'desc' }],
      select: {
        route: {
          select: {
            ...ROUTE_LIST_SELECT,
            savedRoutes: {
              where: { userId },
              select: { userId: true },
            },
          },
        },
      },
      take: limit,
      skip: offset,
    });

    return this.routesService.toRouteListItems(
      ratings.map(({ route: { savedRoutes, ...route } }) => ({
        ...route,
        isSaved: savedRoutes.length > 0,
      })),
    );
  }

  // Same filter as getMyRatedRoutes, so the header matches the list
  async getMyRatingsStat(userId: string): Promise<MyRatingsStatistic> {
    const { _avg, _count } = await this.prisma.routeRating.aggregate({
      where: {
        userId,
        route: { status: 'PUBLISHED' },
      },
      _avg: { rating: true },
      _count: true,
    });

    return {
      ratingsCount: _count,
      myRatingAverage: _avg.rating,
    };
  }

  async rateRoute(
    userId: string,
    routeId: string,
    rateDto: RateRouteDto,
  ): Promise<RouteRatingSummary> {
    const { rating } = rateDto;

    return this.prisma.$transaction(async (tx) => {
      const [route] = await tx.$queryRaw<{ createdByUserId: string }[]>`
        SELECT "createdByUserId"
        FROM "Route"
        WHERE "id" = ${routeId}
        FOR NO KEY UPDATE
      `;

      if (!route) {
        throw new NotFoundException('Маршрут не знайдено');
      }
      if (route.createdByUserId === userId) {
        throw new ForbiddenException('Ви не можете оцінювати свій маршрут');
      }

      const vote = await tx.routeRating.upsert({
        where: { routeId_userId: { routeId, userId } },
        create: { routeId, userId, rating },
        update: { rating },
        select: { rating: true },
      });

      const summary = await tx.route.findUniqueOrThrow({
        where: { id: routeId },
        select: { ratingAverage: true, ratingCount: true },
      });

      return {
        rating: summary.ratingAverage ?? 0,
        reviewCount: summary.ratingCount,
        myRating: vote.rating,
      };
    });
  }
}
