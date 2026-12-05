import { StyleSheet } from 'react-native'

import { FlashList } from '@shopify/flash-list'

import { RoutesListFooter } from '@/src/features/explore/components/RoutesListFooter'
import { AllRouteCard, RoutesEmptyState } from '@/src/shared/components'
import { TAB_BAR_HEIGHT } from '@/src/shared/constants'
import { spacing } from '@/src/theme/spacing'

import {
  MY_RATINGS_EMPTY_STATE_DESCRIPTION,
  MY_RATINGS_EMPTY_STATE_TITLE,
} from '../constants'
import { useMyRatings } from '../hooks/useMyRatings'

export const MyRatingsList = () => {
  const { ratedRoutes, isLoading, hasMore, loadError, loadMoreRatedRoutes } =
    useMyRatings()

  return (
    <FlashList
      data={ratedRoutes}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <AllRouteCard route={item} saved={item.isSaved} />
      )}
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        // While hasMore is true the list is still loading or failed to load
        hasMore ? null : (
          <RoutesEmptyState
            titleText={MY_RATINGS_EMPTY_STATE_TITLE}
            descriptionText={MY_RATINGS_EMPTY_STATE_DESCRIPTION}
          />
        )
      }
      ListFooterComponent={
        <RoutesListFooter
          isLoading={isLoading}
          error={loadError}
          onRetry={loadMoreRatedRoutes}
        />
      }
      onEndReached={() => {
        if (!loadError) loadMoreRatedRoutes()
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
