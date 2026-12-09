import { Prisma } from 'src/prisma/generated/client';

/**
 * Prisma passes `contains` values into `ILIKE '%' || value || '%'` without
 * escaping, so `%` or `_` typed by the user act as wildcards: a search for "%"
 * matches every route and turns the trigram index lookup into a full scan.
 * Postgres treats backslash as the default LIKE escape character.
 */
export const escapeLikePattern = (value: string): string =>
  value.replace(/[\\%_]/g, (char) => `\\${char}`);

/**
 * Case-insensitive substring search on title and region.
 *
 * `contains` + `mode: 'insensitive'` compiles to `ILIKE '%…%'`, which is served
 * by the `gin_trgm_ops` GIN indexes on `Route.title` / `Route.region`
 * (migration `route_text_search_trgm`). Queries shorter than 3 characters
 * produce no full trigrams, so Postgres falls back to a sequential scan for them.
 */
export const buildRouteTextSearchWhere = (
  searchText?: string,
): Prisma.RouteWhereInput['OR'] => {
  const normalized = searchText?.trim();

  if (!normalized) return undefined;

  const pattern = escapeLikePattern(normalized);

  return [
    { title: { contains: pattern, mode: 'insensitive' } },
    { region: { contains: pattern, mode: 'insensitive' } },
  ];
};
