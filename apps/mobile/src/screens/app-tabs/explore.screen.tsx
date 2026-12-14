import { useCallback, useEffect, useRef, useState } from 'react'

import { StyleSheet, View } from 'react-native'

import { BottomSheetModal } from '@gorhom/bottom-sheet'
import type { RouteListItem } from '@hiking/shared'
import { FlashList, FlashListRef } from '@shopify/flash-list'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context'

import {
  AllRouteCard,
  CategoryChipsQuickSelect,
  FiltersBottomSheet,
  RoutesEmptyState,
  RoutesListFooter,
  RoutesRefreshStatus,
} from '@/src/features/explore/components'
import { DEFAULT_FORM_VALUES } from '@/src/features/explore/constants'
import { useExplore } from '@/src/features/explore/hooks/useExplore'
import { toSearchPayload } from '@/src/features/explore/mappers/search.payload'
import type { SearchFormValues } from '@/src/features/explore/schemas/search.schema'
import { useExploreStore } from '@/src/features/explore/store/explore.store'
import { hasActiveFilters } from '@/src/features/explore/utills/has-active-filters'
import { MapToggleButton } from '@/src/features/routes-map/components'
import { AppSearch, RoutesLoader } from '@/src/shared/components'
import {
  useDebounce,
  useKeyboardVisible,
  useUserLocation,
} from '@/src/shared/hooks'
import { colors } from '@/src/theme/colors'

const NEAR_ME_PRESET_RADIUS_KM = 10
// CustomTabBar height without the safe area inset, plus a gap above it
const MAP_BUTTON_OFFSET = 80

export default function ExploreScreen() {
  const insets = useSafeAreaInsets()
  const isKeyboardVisible = useKeyboardVisible()
  const userLocation = useUserLocation()
  const {
    routes,
    isRefreshing,
    isLoadingMore,
    hasLoaded,
    resultsVersion,
    refreshError,
    loadMoreError,
    appliedFilters,
    appliedSearchPayload,
    applyFilters,
    loadRoutes,
    loadMore,
    applySearchText,
    retryRefresh,
    retryLoadMore,
  } = useExplore()
  const [searchText, setSearchText] = useState(
    appliedSearchPayload?.searchText ?? ''
  )

  const sheetRef = useRef<BottomSheetModal>(null)
  const listRef = useRef<FlashListRef<RouteListItem>>(null)

  const { nearMe } = useLocalSearchParams<{ nearMe?: string }>()

  const debouncedSearchText = useDebounce<string>(searchText, 500)

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present()
  }, [])

  const handleSearchText = (newText: string) => {
    setSearchText(newText)
  }

  const handleApplyFilters = useCallback(
    (filters: SearchFormValues) => {
      applyFilters(filters, toSearchPayload(filters, userLocation.location))
    },
    [applyFilters, userLocation.location]
  )

  const handleRetryRefresh = () => {
    retryRefresh()
  }

  useEffect(() => {
    if (nearMe !== 'true' || userLocation.isLoading) {
      return
    }

    if (userLocation.location) {
      handleApplyFilters({
        ...DEFAULT_FORM_VALUES,
        ...useExploreStore.getState().appliedFilters,
        nearMe: true,
        radius: NEAR_ME_PRESET_RADIUS_KM,
      })
    }

    router.setParams({ nearMe: undefined })
  }, [
    nearMe,
    userLocation.isLoading,
    userLocation.location,
    handleApplyFilters,
  ])

  useEffect(() => {
    applySearchText(debouncedSearchText)
  }, [debouncedSearchText, applySearchText])

  useFocusEffect(
    useCallback(() => {
      void loadRoutes()
    }, [loadRoutes])
  )

  // Runs after the new first page has rendered, so FlashList measures it first
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false })
  }, [resultsVersion])

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppSearch
        text={searchText}
        placeholder='Пошук маршрутів, локацій'
        preIconName='search'
        postIconName='sliders'
        isLoading={isRefreshing}
        isFilterActive={hasActiveFilters(appliedFilters)}
        onFilterPress={handleOpenSheet}
        onTextChange={handleSearchText}
      />

      <View style={styles.categoryChips}>
        <CategoryChipsQuickSelect
          appliedFilters={appliedFilters}
          handleApplyFilters={handleApplyFilters}
        />
      </View>

      {!hasLoaded ? (
        <View style={styles.loader}>
          {refreshError ? (
            <RoutesListFooter
              isLoading={false}
              error={refreshError}
              onRetry={handleRetryRefresh}
            />
          ) : (
            <RoutesLoader />
          )}
        </View>
      ) : (
        <>
          <RoutesRefreshStatus
            hasError={refreshError != null}
            onRetry={handleRetryRefresh}
          />
          <FlashList
            ref={listRef}
            data={routes}
            maintainVisibleContentPosition={{ disabled: true }}
            ListEmptyComponent={<RoutesEmptyState />}
            ListFooterComponent={
              <RoutesListFooter
                isLoading={isLoadingMore}
                error={loadMoreError}
                onRetry={() => {
                  void retryLoadMore()
                }}
              />
            }
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            onEndReached={() => {
              void loadMore()
            }}
            onEndReachedThreshold={0.5}
            renderItem={({ item }) => (
              <AllRouteCard route={item} saved={item?.isSaved} />
            )}
          />
        </>
      )}

      {!isKeyboardVisible && (
        <View
          style={[
            styles.mapButton,
            { bottom: insets.bottom + MAP_BUTTON_OFFSET },
          ]}
          pointerEvents='box-none'
        >
          <MapToggleButton
            label='Мапа'
            iconName='map'
            accessibilityLabel='Показати маршрути на мапі'
            onPress={() => router.push('/routes/map')}
          />
        </View>
      )}

      <FiltersBottomSheet
        sheetRef={sheetRef}
        userLocation={userLocation}
        appliedFilters={appliedFilters}
        onApply={handleApplyFilters}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.backgroundPrimary },
  // Room for the tab bar and the floating map button
  list: { paddingBottom: 150 },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  categoryChips: { marginTop: 12, paddingBottom: 12 },
  mapButton: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  hScroll: { paddingHorizontal: 16, gap: 12, paddingBottom: 4 },
  vGap: { gap: 12 },
})
