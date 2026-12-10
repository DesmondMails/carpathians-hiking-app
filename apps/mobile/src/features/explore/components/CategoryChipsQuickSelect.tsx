import { FC } from 'react'

import { ScrollView, StyleSheet } from 'react-native'

import { FilterChip } from '@/src/shared/components/FilterChip'
import { isSameValue } from '@/src/shared/utils/isSameValue'

import { DEFAULT_FORM_VALUES, EXPLORE_CATEGORIES } from '../constants'
import { SearchFormValues } from '../schemas/search.schema'

interface CategoryChipsQuickSelectProps {
  appliedFilters: SearchFormValues
  handleApplyFilters: (filters: SearchFormValues) => void
}

const isCategoryActive = (
  filter: Partial<SearchFormValues>,
  applied: SearchFormValues
) =>
  (Object.keys(filter) as (keyof SearchFormValues)[]).every((key) =>
    isSameValue(filter[key], applied[key])
  )

export const CategoryChipsQuickSelect: FC<CategoryChipsQuickSelectProps> = ({
  appliedFilters,
  handleApplyFilters,
}) => {
  const handleQuickFilterSelected = (filter: Partial<SearchFormValues>) => {
    const isActiveFilterClicked = isCategoryActive(filter, appliedFilters)

    const filterToApply = isActiveFilterClicked
      ? DEFAULT_FORM_VALUES
      : { ...DEFAULT_FORM_VALUES, ...filter }

    handleApplyFilters(filterToApply)
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={cc.row}
    >
      {EXPLORE_CATEGORIES.map((cat) => {
        const isActive = isCategoryActive(cat.value, appliedFilters)

        return (
          <FilterChip
            key={cat.label}
            label={cat.label}
            icon={cat.icon as any}
            isActive={isActive}
            onPress={() => handleQuickFilterSelected(cat.value)}
          />
        )
      })}
    </ScrollView>
  )
}

const cc = StyleSheet.create({
  row: { paddingHorizontal: 16, gap: 8, paddingBottom: 4 },
})
