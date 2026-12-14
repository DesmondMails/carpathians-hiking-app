import type { MapBbox } from '../types'

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

/**
 * MapLibre visible bounds come as [northEast, southWest] and can go past
 * ±180 when zoomed far out; the API rejects those, so clamp them.
 */
export const toMapBbox = (
  visibleBounds: [number[], number[]]
): MapBbox | undefined => {
  const [northEast, southWest] = visibleBounds
  const bbox = {
    minLng: clamp(southWest[0], -180, 180),
    minLat: clamp(southWest[1], -90, 90),
    maxLng: clamp(northEast[0], -180, 180),
    maxLat: clamp(northEast[1], -90, 90),
  }

  if (bbox.minLng >= bbox.maxLng || bbox.minLat >= bbox.maxLat) {
    return undefined
  }

  return bbox
}

/** 1 маршрут, 3 маршрути, 5 маршрутів, 21 маршрут */
export const formatRoutesCount = (count: number): string => {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return `${count} маршрут`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} маршрути`
  }

  return `${count} маршрутів`
}

export const WORLD_BBOX: MapBbox = {
  minLng: -180,
  minLat: -90,
  maxLng: 180,
  maxLat: 90,
}

/** Grows the area by `ratio` of its width/height on every side, within the world */
export const expandBbox = (bbox: MapBbox, ratio: number): MapBbox => {
  const padLng = (bbox.maxLng - bbox.minLng) * ratio
  const padLat = (bbox.maxLat - bbox.minLat) * ratio

  return {
    minLng: clamp(bbox.minLng - padLng, -180, 180),
    minLat: clamp(bbox.minLat - padLat, -90, 90),
    maxLng: clamp(bbox.maxLng + padLng, -180, 180),
    maxLat: clamp(bbox.maxLat + padLat, -90, 90),
  }
}

/** true when `inner` lies completely inside `outer` */
export const bboxContains = (outer: MapBbox, inner: MapBbox): boolean =>
  inner.minLng >= outer.minLng &&
  inner.minLat >= outer.minLat &&
  inner.maxLng <= outer.maxLng &&
  inner.maxLat <= outer.maxLat

export const bboxIntersects = (a: MapBbox, b: MapBbox): boolean =>
  a.minLng <= b.maxLng &&
  a.maxLng >= b.minLng &&
  a.minLat <= b.maxLat &&
  a.maxLat >= b.minLat

// A route's bbox never changes, so it is computed once per feature object
const featureBboxCache = new WeakMap<object, MapBbox>()

export const getLineBbox = (feature: {
  geometry: { coordinates: [number, number][] }
}): MapBbox => {
  const cached = featureBboxCache.get(feature)
  if (cached) return cached

  const bbox = { minLng: 180, minLat: 90, maxLng: -180, maxLat: -90 }

  for (const [lng, lat] of feature.geometry.coordinates) {
    bbox.minLng = Math.min(bbox.minLng, lng)
    bbox.minLat = Math.min(bbox.minLat, lat)
    bbox.maxLng = Math.max(bbox.maxLng, lng)
    bbox.maxLat = Math.max(bbox.maxLat, lat)
  }

  featureBboxCache.set(feature, bbox)
  return bbox
}

/** Routes that cross the visible area, for the "N маршрутів у цій області" label */
export const countRoutesInBbox = (
  features: { geometry: { coordinates: [number, number][] } }[],
  bbox: MapBbox | undefined
): number =>
  bbox
    ? features.filter((feature) => bboxIntersects(getLineBbox(feature), bbox))
        .length
    : features.length

/** Same filters give the same key, whatever the property order */
export const toFiltersKey = (filters: object): string =>
  JSON.stringify(
    Object.entries(filters)
      .filter(([, value]) => value !== undefined)
      .sort(([a], [b]) => a.localeCompare(b))
  )

/**
 * A tap returns every line under the finger from every layer of the source,
 * so one route can come back several times (line and casing). Keeps each
 * route once, in the order MapLibre returned them.
 */
export const uniqueRoutesFromPress = <T extends { id?: unknown }>(
  features: { properties?: T | null }[]
): T[] => {
  const seen = new Set<unknown>()
  const routes: T[] = []

  for (const feature of features) {
    const properties = feature.properties
    if (!properties?.id || seen.has(properties.id)) continue

    seen.add(properties.id)
    routes.push(properties)
  }

  return routes
}
