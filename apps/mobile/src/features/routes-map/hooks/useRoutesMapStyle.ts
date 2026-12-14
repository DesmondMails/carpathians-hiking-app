import { useEffect, useState } from 'react'

import { HILLSHADE_ENABLED, MAP_STYLE_URL } from '../constants'
import { isMapStyleJson, withHillshade } from '../utils/map-style'

type RoutesMapStyle = string | object

// Shared across screen visits: the style is fetched once per app run
let stylePromise: Promise<RoutesMapStyle> | null = null

// A slow style server must not keep the loader up: fall back to the plain style
const STYLE_FETCH_TIMEOUT_MS = 8000

const loadStyle = (): Promise<RoutesMapStyle> => {
  if (stylePromise) return stylePromise

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), STYLE_FETCH_TIMEOUT_MS)

  stylePromise = fetch(MAP_STYLE_URL, { signal: controller.signal })
    .then((response) => {
      if (!response.ok) throw new Error(`Map style: HTTP ${response.status}`)
      return response.json() as Promise<unknown>
    })
    .then((json) => {
      if (!isMapStyleJson(json)) throw new Error('Map style: unexpected shape')
      return withHillshade(json)
    })
    .catch(() => {
      // Without relief the map still works: MapLibre loads the URL itself.
      // Forget the failure, so the next visit tries the relief again
      stylePromise = null
      return MAP_STYLE_URL
    })
    .finally(() => clearTimeout(timeout))

  return stylePromise
}

/**
 * The routes map style: the vector style with relief shading added, or the
 * plain style URL when relief is off or the style JSON can't be loaded.
 * `style` is undefined until it is known.
 */
export const useRoutesMapStyle = () => {
  const [style, setStyle] = useState<RoutesMapStyle | undefined>(
    HILLSHADE_ENABLED ? undefined : MAP_STYLE_URL
  )

  useEffect(() => {
    if (!HILLSHADE_ENABLED) return

    let isActive = true
    void loadStyle().then((loaded) => {
      if (isActive) setStyle(loaded)
    })

    return () => {
      isActive = false
    }
  }, [])

  return style
}
