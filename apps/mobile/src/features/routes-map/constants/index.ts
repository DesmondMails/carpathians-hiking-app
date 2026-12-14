import type { Coordinate } from '@/src/features/map/types'

// Roughly the middle of the Ukrainian Carpathians, used when location is unknown
export const CARPATHIANS_CENTER: Coordinate = [24.0, 48.45]
export const CARPATHIANS_ZOOM = 7.5
export const USER_LOCATION_ZOOM = 10.5

// Waits until the camera settles before asking the API for the new area
export const MAP_REGION_DEBOUNCE_MS = 350

export const OPEN_TOPO_TILE_URLS = [
  'https://a.tile.opentopomap.org/{z}/{x}/{y}.png',
  'https://b.tile.opentopomap.org/{z}/{x}/{y}.png',
  'https://c.tile.opentopomap.org/{z}/{x}/{y}.png',
]

export const OPEN_TOPO_ATTRIBUTION =
  '© OpenStreetMap contributors, SRTM | © OpenTopoMap (CC-BY-SA)'

// Each request asks for the visible area grown by this share of its size on
// every side (0.5 -> twice as wide and tall), so short pans need no request
export const MAP_BBOX_PADDING_RATIO = 0.5

// Routes kept on the map across pans; the oldest are dropped past this
export const MAP_ROUTES_CACHE_LIMIT = 1000

// Areas remembered as fully loaded for the current filters
export const MAP_LOADED_AREAS_LIMIT = 20
