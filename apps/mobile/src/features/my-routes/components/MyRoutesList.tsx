import { StyleSheet } from 'react-native'

import { FlashList } from '@shopify/flash-list'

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
  MY_ROUTES_EMPTY_STATE_DESCRIPTION,
  MY_ROUTES_EMPTY_STATE_TITLE,
} from '../constants'
import { useMyRoutes } from '../hooks/useMyRoutes'

export const MyRoutesList = ({
  ListHeaderComponent,
  difficulty,
}: RouteCollectionListProps) => {
  const { myRoutes, isLoading, hasMore, loadError, loadMoreRoutes } =
    useMyRoutes()

  const visibleRoutes = filterByDifficulty(myRoutes, difficulty)
  const isFilteredEmpty = !!difficulty && myRoutes.length > 0

  return (
    <FlashList
      data={visibleRoutes}
      ListHeaderComponent={ListHeaderComponent}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <AllRouteCard route={item} saved={item.isSaved} />
      )}
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        // While hasMore is true the list is still loading or failed to load
        hasMore ? null : (
          <RoutesEmptyState
            titleText={
              isFilteredEmpty
                ? FILTERED_EMPTY_STATE_TITLE
                : MY_ROUTES_EMPTY_STATE_TITLE
            }
            descriptionText={
              isFilteredEmpty
                ? FILTERED_EMPTY_STATE_DESCRIPTION
                : MY_ROUTES_EMPTY_STATE_DESCRIPTION
            }
          />
        )
      }
      ListFooterComponent={
        <RoutesListFooter
          isLoading={isLoading}
          error={loadError}
          onRetry={loadMoreRoutes}
        />
      }
      onEndReached={() => {
        if (!loadError) loadMoreRoutes()
      }}
      onEndReachedThreshold={0.5}
    />
  )
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: TAB_BAR_HEIGHT + spacing.xxl,
  },
})
