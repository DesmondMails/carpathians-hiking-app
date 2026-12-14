import { RouteDifficulty } from '.'

// Minimal GeoJSON shapes, so the shared package needs no @types/geojson.
// Coordinates are [longitude, latitude], as GeoJSON and MapLibre expect.
export interface RouteMapLineString {
  type: 'LineString'
  coordinates: [number, number][]
}

export interface RouteMapFeatureProperties {
  id: string
  title: string
  region: string | null
  difficulty: RouteDifficulty | null
  distanceM: number | null
  elevationGainM: number | null
  durationH: number | null
  rating: number | null
  reviewCount: number
}

export interface RouteMapFeature {
  type: 'Feature'
  id: string
  geometry: RouteMapLineString
  properties: RouteMapFeatureProperties
}

export interface RoutesMapResponse {
  type: 'FeatureCollection'
  features: RouteMapFeature[]
  // true when more routes match than the server returns; the client can ask to zoom in
  isTruncated: boolean
}
