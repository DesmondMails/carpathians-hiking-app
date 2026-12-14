import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native'

import { Feather } from '@expo/vector-icons'
import { BottomSheetModal } from '@gorhom/bottom-sheet'
import type { RouteMapFeatureProperties } from '@hiking/shared'
import type { CameraRef } from '@maplibre/maplibre-react-native'
import { router } from 'expo-router'
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context'

import { FiltersBottomSheet } from '@/src/features/explore/components'
import { useExplore } from '@/src/features/explore/hooks/useExplore'
import { toSearchPayload } from '@/src/features/explore/mappers/search.payload'
import type { SearchFormValues } from '@/src/features/explore/schemas/search.schema'
import { hasActiveFilters } from '@/src/features/explore/utills/has-active-filters'
import type { Coordinate } from '@/src/features/map/types'
import {
  MapLoadingOverlay,
  MapRouteCard,
  MapRoutePicker,
  MapToggleButton,
  RoutesMapView,
} from '@/src/features/routes-map/components'
import {
  MAP_BACKGROUND_COLOR,
  MAP_REGION_DEBOUNCE_MS,
  USER_LOCATION_ZOOM,
} from '@/src/features/routes-map/constants'
import { useRoutesMapStyle } from '@/src/features/routes-map/hooks/useRoutesMapStyle'
import { useRoutesMapStore } from '@/src/features/routes-map/store/routes-map.store'
import type { MapBbox } from '@/src/features/routes-map/types'
import {
  countRoutesInBbox,
  formatRoutesCount,
} from '@/src/features/routes-map/utils'
import { AppText } from '@/src/shared/components/AppText'
import { useUserLocation } from '@/src/shared/hooks'
import { colors } from '@/src/theme/colors'
import { fontFamily } from '@/src/theme/typography'

export default function RoutesMapScreen() {
  const insets = useSafeAreaInsets()
  const userLocation = useUserLocation()
  const { appliedFilters, appliedSearchPayload, applyFilters } = useExplore()

  const routes = useRoutesMapStore((state) => state.routes)
  const isTruncated = useRoutesMapStore((state) => state.isTruncated)
  const isLoading = useRoutesMapStore((state) => state.isLoading)
  const error = useRoutesMapStore((state) => state.error)
  const selectedRoute = useRoutesMapStore((state) => state.selectedRoute)
  const loadRoutes = useRoutesMapStore((state) => state.loadRoutes)
  const selectRoute = useRoutesMapStore((state) => state.selectRoute)
  const reset = useRoutesMapStore((state) => state.reset)

  const cameraRef = useRef<CameraRef>(null)
  const sheetRef = useRef<BottomSheetModal>(null)
  const visibleBboxRef = useRef<MapBbox | undefined>(undefined)
  // State copy of the visible area: the label counts only routes in view
  const [visibleBbox, setVisibleBbox] = useState<MapBbox | undefined>()

  const mapStyle = useRoutesMapStyle()
  const [mapLoadState, setMapLoadState] = useState<
    'loading' | 'ready' | 'failed'
  >('loading')
  // Bumped by "retry": remounts the map so it loads its style from scratch
  const [mapAttempt, setMapAttempt] = useState(0)
  const reloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // "Біля мене" search wins, then the device location, then the Carpathians
  const initialCenter: Coordinate | undefined =
    appliedSearchPayload.longitude != null &&
    appliedSearchPayload.latitude != null
      ? [appliedSearchPayload.longitude, appliedSearchPayload.latitude]
      : userLocation.location
        ? [
            userLocation.location.coords.longitude,
            userLocation.location.coords.latitude,
          ]
        : undefined

  const handleVisibleAreaChange = useCallback(
    (bbox: MapBbox | undefined) => {
      visibleBboxRef.current = bbox
      setVisibleBbox(bbox)

      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current)

      reloadTimerRef.current = setTimeout(() => {
        void loadRoutes(appliedSearchPayload, bbox)
      }, MAP_REGION_DEBOUNCE_MS)
    },
    [appliedSearchPayload, loadRoutes]
  )

  // New filters from the sheet: reload the area the user is looking at now
  useEffect(() => {
    if (!visibleBboxRef.current) return

    void loadRoutes(appliedSearchPayload, visibleBboxRef.current)
  }, [appliedSearchPayload, loadRoutes])

  useEffect(() => {
    return () => {
      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current)
      reset()
    }
  }, [reset])

  const handleApplyFilters = (filters: SearchFormValues) => {
    void applyFilters(filters, toSearchPayload(filters, userLocation.location))
  }

  // Several routes under one tap: let the user pick instead of guessing
  const [routeChoices, setRouteChoices] = useState<
    RouteMapFeatureProperties[] | null
  >(null)

  const handleRoutesPress = useCallback(
    (pressed: RouteMapFeatureProperties[]) => {
      if (pressed.length === 1) {
        setRouteChoices(null)
        selectRoute(pressed[0])
        return
      }

      selectRoute(null)
      setRouteChoices(pressed)
    },
    [selectRoute]
  )

  const handlePickRoute = (route: RouteMapFeatureProperties) => {
    setRouteChoices(null)
    selectRoute(route)
  }

  const handleMapPress = useCallback(() => {
    setRouteChoices(null)
    selectRoute(null)
  }, [selectRoute])

  const handleLocatePress = () => {
    const coords = userLocation.location?.coords

    if (!coords) {
      void userLocation.recoverLocation()
      return
    }

    cameraRef.current?.setCamera({
      centerCoordinate: [coords.longitude, coords.latitude],
      zoomLevel: USER_LOCATION_ZOOM,
      animationDuration: 600,
    })
  }

  const handleOpenRoute = () => {
    if (!selectedRoute) return

    router.push({
      pathname: '/routes/[id]',
      params: { id: selectedRoute.id },
    })
  }

  const handleMapLoaded = useCallback(() => setMapLoadState('ready'), [])
  const handleMapLoadFailed = useCallback(() => setMapLoadState('failed'), [])

  const handleMapRetry = () => {
    setMapLoadState('loading')
    setMapAttempt((attempt) => attempt + 1)
  }

  const handleRetry = () => {
    void loadRoutes(appliedSearchPayload, visibleBboxRef.current)
  }

  // The store keeps routes outside the view too, so count what is on screen
  const routesCount = useMemo(
    () => countRoutesInBbox(routes.features, visibleBbox),
    [routes.features, visibleBbox]
  )
  // Cached lines stay visible while panning, so "loading" only shows on an empty view
  const statusText =
    isLoading && routesCount === 0
      ? 'Завантаження…'
    : isTruncated
      ? 'Наблизь мапу, щоб побачити всі маршрути'
      : routesCount
        ? `${formatRoutesCount(routesCount)} у цій області`
        : 'Тут маршрутів не знайдено'

  return (
    <View style={styles.root}>
      {mapStyle && (
        <RoutesMapView
          key={mapAttempt}
          mapStyle={mapStyle}
          routes={routes}
        selectedRouteId={selectedRoute?.id ?? null}
        initialCenter={initialCenter}
        cameraRef={cameraRef}
        onRoutesPress={handleRoutesPress}
        onMapPress={handleMapPress}
          onVisibleAreaChange={handleVisibleAreaChange}
          onMapLoaded={handleMapLoaded}
          onMapLoadFailed={handleMapLoadFailed}
        />
      )}

      {mapLoadState !== 'ready' && (
        <MapLoadingOverlay
          hasFailed={mapLoadState === 'failed'}
          onRetry={handleMapRetry}
        />
      )}

      <SafeAreaView edges={['top']} style={styles.top} pointerEvents='box-none'>
        <View style={styles.topRow}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole='button'
            accessibilityLabel='Назад до списку'
            style={styles.iconButton}
          >
            <Feather name='arrow-left' size={20} color={colors.textPrimary} />
          </Pressable>

          <Pressable
            onPress={() => sheetRef.current?.present()}
            accessibilityRole='button'
            accessibilityLabel='Фільтри'
            accessibilityState={{ selected: hasActiveFilters(appliedFilters) }}
            style={styles.iconButton}
          >
            <Feather
              name='sliders'
              size={18}
              color={
                hasActiveFilters(appliedFilters)
                  ? colors.primary
                  : colors.textPrimary
              }
            />
            {hasActiveFilters(appliedFilters) && (
              <View style={styles.activeDot} />
            )}
          </Pressable>
        </View>

        <View style={styles.sideButtons} pointerEvents='box-none'>
          <Pressable
            onPress={handleLocatePress}
            accessibilityRole='button'
            accessibilityLabel='Моє місцезнаходження'
            style={styles.iconButton}
          >
            <Feather name='navigation' size={18} color={colors.primary} />
          </Pressable>
        </View>
      </SafeAreaView>

      <View
        style={[styles.bottom, { bottom: insets.bottom + 16 }]}
        pointerEvents='box-none'
      >
        {routeChoices ? (
          <MapRoutePicker
            routes={routeChoices}
            onPick={handlePickRoute}
            onClose={handleMapPress}
          />
        ) : selectedRoute ? (
          <MapRouteCard
            route={selectedRoute}
            onOpen={handleOpenRoute}
            onClose={handleMapPress}
          />
        ) : (
          <View style={styles.bottomCenter} pointerEvents='box-none'>
            {error ? (
              <Pressable
                onPress={handleRetry}
                accessibilityRole='button'
                style={[styles.statusPill, styles.errorPill]}
              >
                <AppText style={[styles.statusText, styles.errorText]}>
                  {error} · Повторити
                </AppText>
              </Pressable>
            ) : (
              <View style={[styles.statusPill, styles.statusRow]}>
                {/* Lines already on screen stay; this only says more are coming */}
                {isLoading && routesCount > 0 && (
                  <ActivityIndicator
                    size='small'
                    color={colors.primary}
                    accessibilityLabel='Завантаження маршрутів'
                  />
                )}
                <AppText style={styles.statusText}>{statusText}</AppText>
              </View>
            )}

            <MapToggleButton
              label='Список'
              iconName='list'
              accessibilityLabel='Показати маршрути списком'
              onPress={() => router.back()}
            />
          </View>
        )}
      </View>

      <FiltersBottomSheet
        sheetRef={sheetRef}
        userLocation={userLocation}
        appliedFilters={appliedFilters}
        onApply={handleApplyFilters}
      />
    </View>
  )
}

const floating = {
  backgroundColor: colors.white,
  shadowColor: colors.black,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.12,
  shadowRadius: 14,
  elevation: 4,
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: MAP_BACKGROUND_COLOR },
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sideButtons: {
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  iconButton: {
    ...floating,
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  bottom: { position: 'absolute', left: 12, right: 12 },
  bottomCenter: { alignItems: 'center', gap: 10 },
  statusPill: {
    ...floating,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 12,
    color: colors.textPrimary,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  errorPill: { backgroundColor: colors.warningLight },
  errorText: { color: colors.warning },
})
