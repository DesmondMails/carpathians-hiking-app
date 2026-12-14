import { BadRequestException } from '@nestjs/common';

import type { RoutesMapQueryDto } from '../dto/routes-map-query.dto';
import type { SearchRouteQueryDto } from '../dto/search-route-query.dto';

// The filters shared by the routes list and the routes map
export type RouteFilterQuery = Omit<SearchRouteQueryDto, 'limit' | 'offset'>;

export interface RoutesMapBbox {
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
}

/**
 * The DTO already requires all four bbox params together; this checks their order.
 * Areas crossing the antimeridian are not supported (not needed for the Carpathians).
 */
export function toRoutesMapBbox(
  query: RoutesMapQueryDto,
): RoutesMapBbox | undefined {
  const { minLng, minLat, maxLng, maxLat } = query;

  if (minLng == null || minLat == null || maxLng == null || maxLat == null) {
    return undefined;
  }

  if (minLng >= maxLng || minLat >= maxLat) {
    throw new BadRequestException(
      'Некоректна область мапи: мінімальні межі мають бути меншими за максимальні',
    );
  }

  return { minLng, minLat, maxLng, maxLat };
}

// undefined means "no restriction"; an empty array means "nothing matches"
export function intersectIds(
  a: string[] | undefined,
  b: string[] | undefined,
): string[] | undefined {
  if (!a) return b;
  if (!b) return a;

  const inB = new Set(b);
  return a.filter((id) => inB.has(id));
}
