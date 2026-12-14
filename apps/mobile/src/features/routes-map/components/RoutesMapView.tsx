import { FC, RefObject, useCallback, useMemo, useRef, useState } from 'react'

import { StyleSheet } from 'react-native'

import type {
  RouteMapFeatureProperties,
  RoutesMapResponse,
} from '@hiking/shared'
import {
  Camera,
  type CameraRef,
  LineLayer,
  MapView,
  type MapViewRef,
  type OnPressEvent,
  ShapeSource,
  UserLocation,
} from '@maplibre/maplibre-react-native'

import { getDifficultyColor } from '@/src/features/explore/utills/diificulties-colors'
import type { Coordinate } from '@/src/features/map/types'
import { colors } from '@/src/theme/colors'

import {
  CARPATHIANS_CENTER,
  CARPATHIANS_ZOOM,
  ROUTE_LINES_BELOW_LAYER_ID,
  USER_LOCATION_ZOOM,
} from '../constants'
import type { MapBbox } from '../types'
import { toMapBbox, uniqueRoutesFromPress } from '../utils'

// Colours come from the same map the list badges use, so both stay in sync
const LINE_COLOR = [
  'match',
  ['get', 'difficulty'],
  'EASY',
  getDifficultyColor('EASY'),
  'MODERATE',
  getDifficultyColor('MODERATE'),
  'HARD',
  getDifficultyColor('HARD'),
  'EXTREME',
  getDifficultyColor('EXTREME'),
  colors.primary,
]

// Below 1, overlapping lines add up and look denser where routes share a path
const ROUTE_LINE_OPACITY = 0.75
const ROUTE_CASING_OPACITY = 0.45

// Lines are thin; a bigger hitbox makes them tappable with a finger
const LINE_HITBOX = { width: 24, height: 24 }

interface RoutesMapViewProps {
  // A style URL or a style JSON object (see useRoutesMapStyle)
  mapStyle: string | object
  routes: RoutesMapResponse
  selectedRouteId: string | null
  initialCenter?: Coordinate
  cameraRef: RefObject<CameraRef | null>
  // Every distinct route under the finger; overlapping lines give several
  onRoutesPress: (routes: RouteMapFeatureProperties[]) => void
  onMapPress: () => void
  onVisibleAreaChange: (bbox: MapBbox | undefined) => void
  onMapLoaded: () => void
  onMapLoadFailed: () => void
}

export const RoutesMapView: FC<RoutesMapViewProps> = ({
  mapStyle,
  routes,
  selectedRouteId,
  initialCenter,
  cameraRef,
  onRoutesPress,
  onMapPress,
  onVisibleAreaChange,
  onMapLoaded,
  onMapLoadFailed,
}) => {
  const mapRef = useRef<MapViewRef>(null)

  // Read once: the camera is uncontrolled after the first render
  const [defaultCamera] = useState(() => ({
    centerCoordinate: initialCenter ?? CARPATHIANS_CENTER,
    zoomLevel: initialCenter ? USER_LOCATION_ZOOM : CARPATHIANS_ZOOM,
  }))

  const isSelected = useMemo(
    () => ['==', ['get', 'id'], selectedRouteId ?? ''],
    [selectedRouteId]
  )

  const handleSourcePress = useCallback(
    (event: OnPressEvent) => {
      const pressed = uniqueRoutesFromPress(
        event.features as { properties?: RouteMapFeatureProperties | null }[]
      )

      if (pressed.length) onRoutesPress(pressed)
    },
    [onRoutesPress]
  )

  const emitVisibleArea = useCallback(async () => {
    const bounds = await mapRef.current?.getVisibleBounds()

    if (bounds) onVisibleAreaChange(toMapBbox(bounds))
  }, [onVisibleAreaChange])

  const handleMapLoaded = useCallback(() => {
    onMapLoaded()
    void emitVisibleArea()
  }, [onMapLoaded, emitVisibleArea])

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      mapStyle={mapStyle}
      rotateEnabled={false}
      pitchEnabled={false}
      compassEnabled={false}
      logoEnabled={false}
      attributionEnabled
      attributionPosition={{ bottom: 8, right: 8 }}
      onPress={onMapPress}
      onDidFinishLoadingMap={handleMapLoaded}
      onDidFailLoadingMap={onMapLoadFailed}
      onRegionDidChange={emitVisibleArea}
    >
      <Camera ref={cameraRef} defaultSettings={defaultCamera} />

      <ShapeSource
        id='routes-map-lines'
        shape={routes as GeoJSON.FeatureCollection}
        hitbox={LINE_HITBOX}
        onPress={handleSourcePress}
      >
        <LineLayer
          id='routes-map-casing'
          belowLayerID={ROUTE_LINES_BELOW_LAYER_ID}
          style={{
            lineColor: 'rgba(20, 42, 31, 0.55)',
            lineWidth: 6,
            lineCap: 'round',
            lineJoin: 'round',
            // Translucent, so a stretch shared by several routes reads darker
            lineOpacity: selectedRouteId ? 0.2 : ROUTE_CASING_OPACITY,
          }}
        />
        <LineLayer
          id='routes-map-line'
          belowLayerID={ROUTE_LINES_BELOW_LAYER_ID}
          style={{
            lineColor: LINE_COLOR as never,
            lineWidth: 3.5,
            lineCap: 'round',
            lineJoin: 'round',
            lineOpacity: selectedRouteId ? 0.3 : ROUTE_LINE_OPACITY,
          }}
        />
        {/* Drawn last, so the selected route sits on top of its neighbours */}
        <LineLayer
          id='routes-map-selected-casing'
          belowLayerID={ROUTE_LINES_BELOW_LAYER_ID}
          filter={isSelected as never}
          style={{
            lineColor: colors.background,
            lineWidth: 9,
            lineCap: 'round',
            lineJoin: 'round',
          }}
        />
        <LineLayer
          id='routes-map-selected'
          belowLayerID={ROUTE_LINES_BELOW_LAYER_ID}
          filter={isSelected as never}
          style={{
            lineColor: LINE_COLOR as never,
            lineWidth: 5,
            lineCap: 'round',
            lineJoin: 'round',
          }}
        />
      </ShapeSource>

      <UserLocation visible animated />
    </MapView>
  )
}
