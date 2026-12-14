import {
  ROUTE_LINES_BELOW_LAYER_ID,
  TERRAIN_ATTRIBUTION,
  TERRAIN_TILES_MAX_ZOOM,
  TERRAIN_TILES_URL,
} from '../constants'

// Only what this file reads or writes; the rest of the style passes through as is
export interface MapStyleJson {
  sources: Record<string, unknown>
  layers: { id: string; [key: string]: unknown }[]
  [key: string]: unknown
}

export const HILLSHADE_SOURCE_ID = 'routes-map-terrain'
export const HILLSHADE_LAYER_ID = 'routes-map-hillshade'

// Relief goes over land cover and water, but under roads, buildings and labels
const FIRST_LAYER_ABOVE_RELIEF = /^(tunnel_|road_|bridge_|building)/

const findHillshadeIndex = (layers: MapStyleJson['layers']): number => {
  const byPrefix = layers.findIndex((layer) =>
    FIRST_LAYER_ABOVE_RELIEF.test(layer.id)
  )
  if (byPrefix !== -1) return byPrefix

  const belowLabels = layers.findIndex(
    (layer) => layer.id === ROUTE_LINES_BELOW_LAYER_ID
  )
  return belowLabels !== -1 ? belowLabels : layers.length
}

/** Returns a copy of `style` with a hillshade layer from free terrain tiles */
export const withHillshade = (style: MapStyleJson): MapStyleJson => {
  if (style.layers.some((layer) => layer.id === HILLSHADE_LAYER_ID)) {
    return style
  }

  const layers = [...style.layers]
  layers.splice(findHillshadeIndex(layers), 0, {
    id: HILLSHADE_LAYER_ID,
    type: 'hillshade',
    source: HILLSHADE_SOURCE_ID,
    paint: {
      'hillshade-exaggeration': 0.35,
      'hillshade-shadow-color': '#5b5340',
      'hillshade-highlight-color': '#ffffff',
      'hillshade-accent-color': '#5b5340',
    },
  })

  return {
    ...style,
    sources: {
      ...style.sources,
      [HILLSHADE_SOURCE_ID]: {
        type: 'raster-dem',
        tiles: [TERRAIN_TILES_URL],
        encoding: 'terrarium',
        tileSize: 256,
        maxzoom: TERRAIN_TILES_MAX_ZOOM,
        attribution: TERRAIN_ATTRIBUTION,
      },
    },
    layers,
  }
}

export const isMapStyleJson = (value: unknown): value is MapStyleJson =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as MapStyleJson).sources === 'object' &&
  Array.isArray((value as MapStyleJson).layers)
