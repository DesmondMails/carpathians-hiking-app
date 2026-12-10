import { FC } from 'react'

import { ScrollView, StyleSheet } from 'react-native'

import { spacing } from '@/src/theme/spacing'

import { FilterChip } from '../FilterChip'
import { DIFFICULTY_FILTER_OPTIONS } from './constants'
import type { DifficultyFilter } from './types'

interface DifficultyFilterChipsProps {
  value: DifficultyFilter
  onChange: (value: DifficultyFilter) => void
}

export const DifficultyFilterChips: FC<DifficultyFilterChipsProps> = ({
  value,
  onChange,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {DIFFICULTY_FILTER_OPTIONS.map((option) => {
        const isActive = option.value === value

        return (
          <FilterChip
            key={option.value}
            label={option.label}
            icon={option.icon}
            isActive={isActive}
            // Tapping the active chip clears the filter, as on Explore
            onPress={() => onChange(isActive ? null : option.value)}
          />
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
})
