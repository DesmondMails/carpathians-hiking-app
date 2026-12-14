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
  RasterLayer,
  RasterSource,
  ShapeSource,
  UserLocation,
} from '@maplibre/maplibre-react-native'

import { getDifficultyColor } from '@/src/features/explore/utills/diificulties-colors'
import type { Coordinate } from '@/src/features/map/types'
import { colors } from '@/src/theme/colors'

import {
  CARPATHIANS_CENTER,
  CARPATHIANS_ZOOM,
  OPEN_TOPO_ATTRIBUTION,
  OPEN_TOPO_TILE_URLS,
  USER_LOCATION_ZOOM,
} from '../constants'
import type { MapBbox } from '../types'
import { toMapBbox } from '../utils'

// The base map is a raster source, so the style itself only needs a background
const BASE_STYLE = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background' as const,
      paint: { 'background-color': '#eef2e6' },
    },
  ],
}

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

// Lines are thin; a bigger hitbox makes them tappable with a finger
const LINE_HITBOX = { width: 24, height: 24 }

interface RoutesMapViewProps {
  routes: RoutesMapResponse
  selectedRouteId: string | null
  initialCenter?: Coordinate
  cameraRef: RefObject<CameraRef | null>
  onRoutePress: (route: RouteMapFeatureProperties) => void
  onMapPress: () => void
  onVisibleAreaChange: (bbox: MapBbox | undefined) => void
}

export const RoutesMapView: FC<RoutesMapViewProps> = ({
  routes,
  selectedRouteId,
  initialCenter,
  cameraRef,
  onRoutePress,
  onMapPress,
  onVisibleAreaChange,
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
      const properties = event.features[0]?.properties as
        | RouteMapFeatureProperties
        | undefined

      if (properties?.id) onRoutePress(properties)
    },
    [onRoutePress]
  )

  const emitVisibleArea = useCallback(async () => {
    const bounds = await mapRef.current?.getVisibleBounds()

    if (bounds) onVisibleAreaChange(toMapBbox(bounds))
  }, [onVisibleAreaChange])

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      mapStyle={BASE_STYLE}
      rotateEnabled={false}
      pitchEnabled={false}
      compassEnabled={false}
      logoEnabled={false}
      attributionEnabled
      attributionPosition={{ bottom: 8, right: 8 }}
      onPress={onMapPress}
      onDidFinishLoadingMap={emitVisibleArea}
      onRegionDidChange={emitVisibleArea}
    >
      <Camera ref={cameraRef} defaultSettings={defaultCamera} />

      <RasterSource
        id='routes-map-opentopo'
        tileSize={256}
        tileUrlTemplates={OPEN_TOPO_TILE_URLS}
        attribution={OPEN_TOPO_ATTRIBUTION}
      >
        <RasterLayer id='routes-map-opentopo-layer' />
      </RasterSource>

      <ShapeSource
        id='routes-map-lines'
        shape={routes as GeoJSON.FeatureCollection}
        hitbox={LINE_HITBOX}
        onPress={handleSourcePress}
      >
        <LineLayer
          id='routes-map-casing'
          style={{
            lineColor: 'rgba(20, 42, 31, 0.55)',
            lineWidth: 6,
            lineCap: 'round',
            lineJoin: 'round',
            lineOpacity: selectedRouteId ? 0.3 : 1,
          }}
        />
        <LineLayer
          id='routes-map-line'
          style={{
            lineColor: LINE_COLOR as never,
            lineWidth: 3.5,
            lineCap: 'round',
            lineJoin: 'round',
            lineOpacity: selectedRouteId ? 0.35 : 1,
          }}
        />
        {/* Drawn last, so the selected route sits on top of its neighbours */}
        <LineLayer
          id='routes-map-selected-casing'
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
