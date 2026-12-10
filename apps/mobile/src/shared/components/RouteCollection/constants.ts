import type { ComponentProps } from 'react'

import type { Feather } from '@expo/vector-icons'
import type { RouteDifficulty } from '@hiking/shared'

type FeatherIconName = ComponentProps<typeof Feather>['name']

// Same labels and icons as the difficulty chips in EXPLORE_CATEGORIES
export const DIFFICULTY_FILTER_OPTIONS: {
  value: RouteDifficulty
  label: string
  icon: FeatherIconName
}[] = [
  { value: 'EASY', label: 'Легкі', icon: 'sun' },
  { value: 'MODERATE', label: 'Помірні', icon: 'crop' },
  { value: 'HARD', label: 'Складні', icon: 'zap' },
]

export const FILTERED_EMPTY_STATE_TITLE = 'Немає маршрутів цієї складності'
export const FILTERED_EMPTY_STATE_DESCRIPTION =
  'Спробуй іншу складність або зніми фільтр.'
