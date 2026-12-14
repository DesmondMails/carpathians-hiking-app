import type {
  RouteMapFeature,
  RouteMapFeatureProperties,
  RoutesMapResponse,
  SearchRoutePayload,
} from '@hiking/shared'
import { create } from 'zustand'

import { getErrorMessage } from '@/src/shared/utils/getErrorMessage'

import { routesMapApi } from '../api/routes-map.api'
import {
  MAP_BBOX_PADDING_RATIO,
  MAP_LOADED_AREAS_LIMIT,
  MAP_ROUTES_CACHE_LIMIT,
} from '../constants'
import type { MapBbox } from '../types'
import {
  bboxContains,
  expandBbox,
  toFiltersKey,
  WORLD_BBOX,
} from '../utils'

type RoutesMapFilters = Omit<SearchRoutePayload, 'limit' | 'offset'>

const EMPTY_COLLECTION: RoutesMapResponse = {
  type: 'FeatureCollection',
  features: [],
  isTruncated: false,
}

interface RoutesMapState {
  // Every route loaded for the current filters, not only the visible ones:
  // panning back must not make lines disappear and reappear
  routes: RoutesMapResponse
  // The last response was cut at the server limit; zooming in shows more
  isTruncated: boolean
  isLoading: boolean
  error: string | null
  // Kept separately from `routes`, so the card stays while the map pans away
  selectedRoute: RouteMapFeatureProperties | null
  loadRoutes: (filters: RoutesMapFilters, visibleBbox?: MapBbox) => Promise<void>
  selectRoute: (route: RouteMapFeatureProperties | null) => void
  reset: () => void
}

/**
 * Adds `incoming` to `current`, newest last. A Map keeps insertion order, so
 * past the limit the routes loaded longest ago are dropped first.
 */
const mergeFeatures = (
  current: RouteMapFeature[],
  incoming: RouteMapFeature[]
): { features: RouteMapFeature[]; hasEvicted: boolean } => {
  const byId = new Map(current.map((feature) => [feature.id, feature]))

  for (const feature of incoming) {
    // Re-inserting moves a route to the end, so the ones in view are kept longest
    byId.delete(feature.id)
    byId.set(feature.id, feature)
  }

  const merged = [...byId.values()]

  return merged.length > MAP_ROUTES_CACHE_LIMIT
    ? {
        features: merged.slice(merged.length - MAP_ROUTES_CACHE_LIMIT),
        hasEvicted: true,
      }
    : { features: merged, hasEvicted: false }
}

export const useRoutesMapStore = create<RoutesMapState>((set, get) => {
  // Only the latest request may write results: panning fires several in a row
  let requestVersion = 0
  // Filters the cached routes were loaded with
  let cachedFiltersKey: string | null = null
  // Areas fully loaded (not truncated) for those filters
  let loadedAreas: MapBbox[] = []

  return {
    routes: EMPTY_COLLECTION,
    isTruncated: false,
    isLoading: false,
    error: null,
    selectedRoute: null,

    loadRoutes: async (filters, visibleBbox) => {
      const filtersKey = toFiltersKey(filters)
      const isSameFilters = filtersKey === cachedFiltersKey
      const areaToCheck = visibleBbox ?? WORLD_BBOX

      if (
        isSameFilters &&
        loadedAreas.some((area) => bboxContains(area, areaToCheck))
      ) {
        // Everything in view is already on the map: drop any request still
        // running for an older area instead of letting it override this state
        requestVersion++
        set({ isLoading: false, error: null })
        return
      }

      const requestBbox = visibleBbox
        ? expandBbox(visibleBbox, MAP_BBOX_PADDING_RATIO)
        : undefined
      const version = ++requestVersion
      set({ isLoading: true, error: null })

      try {
        const response = await routesMapApi.loadRoutesMap(filters, requestBbox)

        if (version !== requestVersion) return

        // New filters replace the old lines only once their answer is here,
        // so the map is never empty in between
        const previous =
          filtersKey === cachedFiltersKey ? get().routes.features : []

        if (filtersKey !== cachedFiltersKey) {
          cachedFiltersKey = filtersKey
          loadedAreas = []
        }

        const { features, hasEvicted } = mergeFeatures(
          previous,
          response.features
        )

        // Dropped routes may sit in an area marked as loaded: forget all areas,
        // so panning there asks the server again
        if (hasEvicted) loadedAreas = []

        if (!response.isTruncated) {
          loadedAreas = [...loadedAreas, requestBbox ?? WORLD_BBOX].slice(
            -MAP_LOADED_AREAS_LIMIT
          )
        }

        set({
          routes: { ...EMPTY_COLLECTION, features },
          isTruncated: response.isTruncated,
          isLoading: false,
        })
      } catch (error) {
        if (version !== requestVersion) return

        set({
          isLoading: false,
          error: getErrorMessage(error, 'Не вдалось завантажити маршрути'),
        })
      }
    },

    selectRoute: (selectedRoute) => set({ selectedRoute }),

    reset: () => {
      requestVersion++
      cachedFiltersKey = null
      loadedAreas = []
      set({
        routes: EMPTY_COLLECTION,
        isTruncated: false,
        isLoading: false,
        error: null,
        selectedRoute: null,
      })
    },
  }
})
