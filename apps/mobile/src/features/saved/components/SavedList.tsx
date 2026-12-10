import { useRef } from 'react'

import { StyleSheet } from 'react-native'

import { RouteListItem } from '@hiking/shared'
import { FlashListRef, FlashList } from '@shopify/flash-list'

import { RoutesListFooter } from '@/src/features/explore/components/RoutesListFooter'
import {
  AllRouteCard,
  FILTERED_EMPTY_STATE_DESCRIPTION,
  FILTERED_EMPTY_STATE_TITLE,
  RouteCollectionListProps,
  RoutesEmptyState,
  filterByDifficulty,
} from '@/src/shared/components'
import { TAB_BAR_HEIGHT } from '@/src/shared/constants'
import { spacing } from '@/src/theme/spacing'

import {
  SAVED_EMPTY_STATE_DESCRIPTION,
  SAVED_EMPTY_STATE_TITLE,
} from '../constants'
import { useSaved } from '../hooks/useSaved'

export const SavedList = ({
  ListHeaderComponent,
  difficulty,
}: RouteCollectionListProps) => {
  const { isLoadingMore, loadError, savedRoutes, loadMoreRoutes } = useSaved()

  const visibleRoutes = filterByDifficulty(savedRoutes, difficulty)
  const isFilteredEmpty = !!difficulty && savedRoutes.length > 0

  const listRef = useRef<FlashListRef<RouteListItem>>(null)

  return (
    <>
      <FlashList
        ref={listRef}
        data={visibleRoutes}
        ListHeaderComponent={ListHeaderComponent}
        maintainVisibleContentPosition={{ disabled: true }}
        ListEmptyComponent={
          <RoutesEmptyState
            titleText={
              isFilteredEmpty
                ? FILTERED_EMPTY_STATE_TITLE
                : SAVED_EMPTY_STATE_TITLE
            }
            descriptionText={
              isFilteredEmpty
                ? FILTERED_EMPTY_STATE_DESCRIPTION
                : SAVED_EMPTY_STATE_DESCRIPTION
            }
          />
        }
        ListFooterComponent={
          <RoutesListFooter
            isLoading={isLoadingMore}
            error={loadError}
            onRetry={loadMoreRoutes}
          />
        }
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onEndReached={() => {
          if (!loadError) loadMoreRoutes()
        }}
        onEndReachedThreshold={0.5}
        renderItem={({ item }) => (
          <AllRouteCard route={item} saved={item?.isSaved} />
        )}
      />
    </>
  )
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: TAB_BAR_HEIGHT + spacing.xxl,
  },
})
