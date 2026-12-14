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
  difficulty: RouteDifficulty | null
  distanceM: number | null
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
