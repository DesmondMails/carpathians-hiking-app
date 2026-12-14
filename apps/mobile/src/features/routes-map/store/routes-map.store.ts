import type {
  RouteMapFeatureProperties,
  RoutesMapResponse,
  SearchRoutePayload,
} from '@hiking/shared'
import { create } from 'zustand'

import { getErrorMessage } from '@/src/shared/utils/getErrorMessage'

import { routesMapApi } from '../api/routes-map.api'
import type { MapBbox } from '../types'

type RoutesMapFilters = Omit<SearchRoutePayload, 'limit' | 'offset'>

const EMPTY_COLLECTION: RoutesMapResponse = {
  type: 'FeatureCollection',
  features: [],
  isTruncated: false,
}

interface RoutesMapState {
  routes: RoutesMapResponse
  isLoading: boolean
  error: string | null
  // Kept separately from `routes`, so the card stays while the map pans away
  selectedRoute: RouteMapFeatureProperties | null
  loadRoutes: (filters: RoutesMapFilters, bbox?: MapBbox) => Promise<void>
  selectRoute: (route: RouteMapFeatureProperties | null) => void
  reset: () => void
}

export const useRoutesMapStore = create<RoutesMapState>((set) => {
  // Only the latest request may write results: panning fires several in a row
  let requestVersion = 0

  return {
    routes: EMPTY_COLLECTION,
    isLoading: false,
    error: null,
    selectedRoute: null,

    loadRoutes: async (filters, bbox) => {
      const version = ++requestVersion
      set({ isLoading: true, error: null })

      try {
        const routes = await routesMapApi.loadRoutesMap(filters, bbox)

        if (version !== requestVersion) return

        set({ routes, isLoading: false })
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
      set({
        routes: EMPTY_COLLECTION,
        isLoading: false,
        error: null,
        selectedRoute: null,
      })
    },
  }
})
