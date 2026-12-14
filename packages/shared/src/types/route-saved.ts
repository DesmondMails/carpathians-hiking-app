export interface RouteSaved {
  routeId: string
  userId: string
  savedAt: string
}

export interface SavedRoutesPayload {
  limit?: number
  offset?: number
}

export interface SavedRoutesStatistic {
  routesCount: number
  routesLengthSumM: number | null
  routesElevationSumM: number | null
}
