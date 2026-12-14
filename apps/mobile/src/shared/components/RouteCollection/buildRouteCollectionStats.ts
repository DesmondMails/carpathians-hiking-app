import type { RouteCollectionStat } from './types'

export const EMPTY_STAT_VALUE = '-'

export interface RouteCollectionStatInput {
  value: number | null | undefined
  label: string
  // Receives only real numbers: null/undefined never reach it
  format?: (value: number) => string
}

/** Header stats for RouteCollectionLayout; a missing value is shown as "-" */
export const buildRouteCollectionStats = (
  inputs: RouteCollectionStatInput[]
): RouteCollectionStat[] =>
  inputs.map(({ value, label, format = String }) => ({
    label,
    value: value == null ? EMPTY_STAT_VALUE : format(value),
  }))
