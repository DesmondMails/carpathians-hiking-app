import type { Coordinate } from '@/src/features/map/types'

// Roughly the middle of the Ukrainian Carpathians, used when location is unknown
export const CARPATHIANS_CENTER: Coordinate = [24.0, 48.45]
export const CARPATHIANS_ZOOM = 7.5
export const USER_LOCATION_ZOOM = 10.5

// Waits until the camera settles before asking the API for the new area
export const MAP_REGION_DEBOUNCE_MS = 350

// OpenFreeMap: free vector tiles, no key. EXPO_PUBLIC_MAP_STYLE_URL can point
// the map at another style (e.g. a self-hosted copy) without a code change.
export const DEFAULT_MAP_STYLE_URL =
  'https://tiles.openfreemap.org/styles/liberty'
export const MAP_STYLE_URL =
  process.env.EXPO_PUBLIC_MAP_STYLE_URL || DEFAULT_MAP_STYLE_URL

// Route lines go under this Liberty layer, the first of its text labels, so
// place and peak names stay readable over the lines. A style without this
// layer id needs its own value here.
export const ROUTE_LINES_BELOW_LAYER_ID = 'waterway_line_label'

// Liberty's background colour: shown while tiles load, so no white flashes
export const MAP_BACKGROUND_COLOR = '#f8f4f0'

// Each request asks for the visible area grown by this share of its size on
// every side (0.5 -> twice as wide and tall), so short pans need no request
export const MAP_BBOX_PADDING_RATIO = 0.5

// Routes kept on the map across pans; the oldest are dropped past this
export const MAP_ROUTES_CACHE_LIMIT = 1000

// Areas remembered as fully loaded for the current filters
export const MAP_LOADED_AREAS_LIMIT = 20

// Relief shading under the vector style. EXPO_PUBLIC_MAP_HILLSHADE=false turns it
// off without a code change (the plain style URL is used then)
export const HILLSHADE_ENABLED = process.env.EXPO_PUBLIC_MAP_HILLSHADE !== 'false'

// Terrain Tiles on AWS (Registry of Open Data): free, no key, Terrarium encoding
export const TERRAIN_TILES_URL =
  'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
export const TERRAIN_TILES_MAX_ZOOM = 15
export const TERRAIN_ATTRIBUTION =
  'Terrain Tiles: Mapzen, AWS (SRTM, EU-DEM © Copernicus, ETOPO1)'
