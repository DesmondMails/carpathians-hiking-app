import type { RouteDifficulty } from '@hiking/shared'

export interface RouteCollectionStat {
  value: string
  label: string
}

export type DifficultyFilter = RouteDifficulty | null
