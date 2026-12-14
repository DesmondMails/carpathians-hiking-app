import type {
  RouteDifficulty,
  RouteMapFeature,
  RouteMapLineString,
  RoutesMapResponse,
} from '@hiking/shared';

interface RouteMapRow {
  id: string;
  title: string;
  region: string | null;
  difficulty: RouteDifficulty | null;
  distanceM: number | null;
  elevationGainM: number | null;
  durationH: number | null;
  ratingAverage: number | null;
  ratingCount: number;
}

function parseLineString(geoJson: string): RouteMapLineString | undefined {
  try {
    const parsed = JSON.parse(geoJson) as Partial<RouteMapLineString>;

    if (parsed.type !== 'LineString' || !Array.isArray(parsed.coordinates)) {
      return undefined;
    }

    return { type: 'LineString', coordinates: parsed.coordinates };
  } catch {
    return undefined;
  }
}

// Keeps the order of `routes`; routes without a stored line are left out
export function toRoutesMapResponse(
  routes: RouteMapRow[],
  linesById: Map<string, string>,
  isTruncated: boolean,
): RoutesMapResponse {
  const features: RouteMapFeature[] = [];

  for (const route of routes) {
    const geoJson = linesById.get(route.id);
    const geometry = geoJson ? parseLineString(geoJson) : undefined;

    if (!geometry) continue;

    features.push({
      type: 'Feature',
      id: route.id,
      geometry,
      properties: {
        id: route.id,
        title: route.title,
        region: route.region,
        difficulty: route.difficulty,
        distanceM: route.distanceM,
        elevationGainM: route.elevationGainM,
        durationH: route.durationH,
        rating: route.ratingAverage,
        reviewCount: route.ratingCount,
      },
    });
  }

  return { type: 'FeatureCollection', features, isTruncated };
}
