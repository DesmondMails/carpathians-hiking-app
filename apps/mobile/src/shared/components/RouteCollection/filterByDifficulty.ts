import type { RouteListItem } from '@hiking/shared'

import type { DifficultyFilter } from './types'

// Client-side only: filters the pages loaded so far, not the whole collection
export const filterByDifficulty = (
  routes: RouteListItem[],
  difficulty: DifficultyFilter
) =>
  difficulty
    ? routes.filter((route) => route.difficulty === difficulty)
    : routes
