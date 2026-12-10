import { FC, useMemo } from 'react'

import type { RoutePoi } from '@hiking/shared'
import {
  CircleLayer,
  Images,
  ShapeSource,
  SymbolLayer,
  type OnPressEvent,
} from '@maplibre/maplibre-react-native'

import { PIN_HITBOX, PIN_RADIUS, SELECTED_SCALE } from '../../../constants'

// Pins are pre-rendered PNGs (see scripts/gen-poi-pins.swift), so MapLibre
// draws all markers in one GPU layer instead of one native view per POI.
// Image names follow `poi-<type lowercase>[-selected]`.
const POI_IMAGES = {
  'poi-water': require('@/assets/images/poi/poi-water.png'),
  'poi-water-selected': require('@/assets/images/poi/poi-water-selected.png'),
  'poi-shelter': require('@/assets/images/poi/poi-shelter.png'),
  'poi-shelter-selected': require('@/assets/images/poi/poi-shelter-selected.png'),
  'poi-camp': require('@/assets/images/poi/poi-camp.png'),
  'poi-camp-selected': require('@/assets/images/poi/poi-camp-selected.png'),
  'poi-viewpoint': require('@/assets/images/poi/poi-viewpoint.png'),
  'poi-viewpoint-selected': require('@/assets/images/poi/poi-viewpoint-selected.png'),
  'poi-peak': require('@/assets/images/poi/poi-peak.png'),
  'poi-peak-selected': require('@/assets/images/poi/poi-peak-selected.png'),
}

interface PoiMarkersProps {
  poiMarkers: RoutePoi[]
  selectedPoi: RoutePoi | null
  handlePoiPress: (e: OnPressEvent) => void
}

export const PoiMarkers: FC<PoiMarkersProps> = ({
  poiMarkers,
  selectedPoi,
  handlePoiPress,
}) => {
  const poiGeoJSON = useMemo(
    (): GeoJSON.FeatureCollection<GeoJSON.Point> => ({
      type: 'FeatureCollection',
      features: poiMarkers.map((poi) => ({
        type: 'Feature',
        id: poi.id,
        geometry: {
          type: 'Point',
          coordinates: [poi.longitude, poi.latitude],
        },
        properties: { id: poi.id, type: poi.type },
      })),
    }),
    [poiMarkers]
  )

  const isSelected = ['==', ['get', 'id'], selectedPoi?.id ?? '']

  return (
    <>
      <Images images={POI_IMAGES} />

      {/* Visual layer only: symbol hit-testing uses the whole PNG box
          (incl. transparent shadow padding), so it gets no onPress */}
      <ShapeSource id='poi-source' shape={poiGeoJSON}>
        <SymbolLayer
          id='poi-layer'
          style={{
            iconImage: [
              'concat',
              'poi-',
              ['downcase', ['get', 'type']],
              ['case', isSelected, '-selected', ''],
            ] as any,
            iconSize: ['case', isSelected, SELECTED_SCALE, 1] as any,
            // Draw the selected pin above its neighbours
            symbolSortKey: ['case', isSelected, 1, 0] as any,
            iconAnchor: 'center',
            // PointAnnotation never hid overlapping pins; keep that behaviour
            iconAllowOverlap: true,
            iconIgnorePlacement: true,
          }}
        />
      </ShapeSource>

      {/* Invisible hit target: circle queries are geometric, so the touch area
          is exactly the pin circle. Separate source because a source's tap
          query covers all of its child layers, including the symbol one */}
      <ShapeSource
        id='poi-hit-source'
        shape={poiGeoJSON}
        hitbox={PIN_HITBOX}
        onPress={handlePoiPress}
      >
        <CircleLayer
          id='poi-hit-layer'
          style={{
            circleRadius: [
              'case',
              isSelected,
              PIN_RADIUS * SELECTED_SCALE,
              PIN_RADIUS,
            ] as any,
            circleOpacity: 0,
          }}
        />
      </ShapeSource>
    </>
  )
}
