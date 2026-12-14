// Kept apart from SavedRoutesStatistic on purpose: the two headers may diverge
export interface MyRoutesStatistic {
  routesCount: number
  routesLengthSumM: number | null
  routesElevationSumM: number | null
}
