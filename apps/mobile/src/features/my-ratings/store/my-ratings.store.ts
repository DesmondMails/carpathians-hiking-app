import { RouteListItem } from '@hiking/shared'
import { create } from 'zustand'

import { getErrorMessage } from '@/src/shared/utils/getErrorMessage'

import { myRatingsApi } from '../api/my-ratings.api'
import { MY_RATINGS_LOAD_LIMIT } from '../constants'

interface MyRatingsState {
  ratedRoutes: RouteListItem[]
  isLoading: boolean
  hasMore: boolean
  loadError: string | null
  loadRatedRoutes: () => void
  loadMoreRatedRoutes: () => void
  changeIsSavedStatus: (routeId: string, isSaved: boolean) => void
  removeRouteLocally: (routeId: string) => void
}

export const useMyRatingsStore = create<MyRatingsState>((set, get) => ({
  ratedRoutes: [],
  isLoading: false,
  hasMore: true,
  loadError: null,

  loadRatedRoutes: () => {
    set({ ratedRoutes: [], isLoading: false, hasMore: true })
    get().loadMoreRatedRoutes()
  },

  loadMoreRatedRoutes: async () => {
    const { hasMore, isLoading, ratedRoutes } = get()

    if (!hasMore || isLoading) return

    const offset = ratedRoutes.length

    set({ isLoading: true, loadError: null })

    try {
      const page = await myRatingsApi.loadMyRatedRoutes({
        limit: MY_RATINGS_LOAD_LIMIT,
        offset,
      })

      // The list was reloaded in the meantime, so this page no longer fits
      if (get().ratedRoutes.length !== offset) return

      set((state) => ({
        ratedRoutes: [...state.ratedRoutes, ...page],
        hasMore: page.length === MY_RATINGS_LOAD_LIMIT,
      }))
    } catch (error) {
      set({
        loadError: getErrorMessage(
          error,
          'Не вдалось завантажити оцінені маршрути'
        ),
      })
    } finally {
      set({ isLoading: false })
    }
  },

  changeIsSavedStatus: (routeId, isSaved) => {
    set((state) => ({
      ratedRoutes: state.ratedRoutes.map((route) =>
        route.id === routeId ? { ...route, isSaved } : route
      ),
    }))
  },

  // The next page offset is `ratedRoutes.length`, so it shrinks with the list
  removeRouteLocally: (routeId) => {
    set((state) => ({
      ratedRoutes: state.ratedRoutes.filter((route) => route.id !== routeId),
    }))
  },
}))
