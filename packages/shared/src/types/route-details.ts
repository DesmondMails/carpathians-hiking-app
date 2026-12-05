import { RoutePoi, RoutePoiEnrichmentStatus } from './route-poi'

export type RouteDifficulty = 'EASY' | 'MODERATE' | 'HARD' | 'EXTREME'
export type RouteType = 'LOOP' | 'OUT_AND_BACK' | 'POINT_TO_POINT'

export interface RouteCoordinate {
  latitude: number
  longitude: number
  elevationM?: number
}

export interface RouteElevationPoint {
  distanceM: number
  elevationM: number
}

export interface RouteAuthor {
  id: string
  name: string
  avatarUrl?: string | null
}

export interface RouteImage {
  id: string
  routeId: string
  uploadedByUserId: string
  url: string
  status: 'APPROVED' | 'PENDING' | 'REJECTED'
  sortOrder: number
  createdAt: string
}

export interface RouteRatingSummary {
  rating: number
  reviewCount: number
  myRating: number | null
}

export interface RouteDetails extends RouteRatingSummary {
  id: string
  title: string
  description?: string | null
  region?: string | null
  difficulty: RouteDifficulty | null
  routeType: RouteType | null
  distanceM: number | null
  elevationGainM: number | null
  durationH: number | null

  coverImageUrl?: string | null
  imageUrls: string[]

  routeCoordinates: RouteCoordinate[]
  elevationProfile: RouteElevationPoint[]
  poiEnrichmentStatus: RoutePoiEnrichmentStatus

  gpxAvailable: boolean

  poiEnrichedFailedAt: string | null
  poiEnrichedFailedError: string | null

  createdBy: RouteAuthor

  isSaved: boolean

  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  createdAt: string
  updatedAt: string
}

export const DIFFICULTY_LABELS: Record<RouteDifficulty, string> = {
  EASY: 'Легкий',
  MODERATE: 'Помірний',
  HARD: 'Складний',
  EXTREME: 'Екстремальний',
}
