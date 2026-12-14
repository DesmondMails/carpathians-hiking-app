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
