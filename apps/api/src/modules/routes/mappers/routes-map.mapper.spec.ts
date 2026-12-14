import { toRoutesMapResponse } from './routes-map.mapper';

const row = (id: string) => ({
  id,
  title: `Route ${id}`,
  region: 'Чорногора',
  difficulty: 'EASY' as const,
  distanceM: 1000,
  elevationGainM: 300,
  durationH: 2.5,
  ratingAverage: 4.5,
  ratingCount: 3,
});

describe('toRoutesMapResponse', () => {
  it('builds features in route order and skips routes without a valid line', () => {
    const lines = new Map([
      ['b', '{"type":"LineString","coordinates":[[24.1,48.1],[24.2,48.2]]}'],
      ['a', '{"type":"LineString","coordinates":[[24,48],[24.01,48.01]]}'],
      ['c', '{"type":"Point","coordinates":[24,48]}'],
      ['d', 'not json'],
    ]);

    const result = toRoutesMapResponse(
      [row('a'), row('b'), row('c'), row('d'), row('e')],
      lines,
      true,
    );

    expect(result.type).toBe('FeatureCollection');
    expect(result.isTruncated).toBe(true);
    expect(result.features.map((f) => f.id)).toEqual(['a', 'b']);
    expect(result.features[1]).toEqual({
      type: 'Feature',
      id: 'b',
      geometry: {
        type: 'LineString',
        coordinates: [
          [24.1, 48.1],
          [24.2, 48.2],
        ],
      },
      properties: {
        id: 'b',
        title: 'Route b',
        region: 'Чорногора',
        difficulty: 'EASY',
        distanceM: 1000,
        elevationGainM: 300,
        durationH: 2.5,
        rating: 4.5,
        reviewCount: 3,
      },
    });
  });
});
