import { MyRoutesStatistic, RouteListItem } from '@hiking/shared'
import { create } from 'zustand'

import { getErrorMessage } from '@/src/shared/utils/getErrorMessage'

import { myRoutesApi } from '../api/my-routes.api'
import { MY_ROUTES_LOAD_LIMIT } from '../constants'

interface MyRoutesState {
  myRoutes: RouteListItem[]
  routesStatistic: MyRoutesStatistic | null
  isLoading: boolean
  hasMore: boolean
  loadError: string | null
  loadMyRoutes: () => void
  loadMoreRoutes: () => void
  loadRoutesStatistic: () => void
  changeIsSavedStatus: (routeId: string, isSaved: boolean) => void
  removeRouteLocally: (routeId: string) => void
}

// Responses from an older stats request are dropped
let statisticVersion = 0

export const useMyRoutesStore = create<MyRoutesState>((set, get) => ({
  myRoutes: [],
  routesStatistic: null,
  isLoading: false,
  hasMore: true,
  loadError: null,

  loadMyRoutes: () => {
    set({ myRoutes: [], isLoading: false, hasMore: true })
    // Runs in parallel and fails on its own: the list never waits for stats
    get().loadRoutesStatistic()
    get().loadMoreRoutes()
  },

  loadRoutesStatistic: async () => {
    const version = ++statisticVersion

    try {
      const routesStatistic = await myRoutesApi.loadMyRoutesStatistic()

      if (version !== statisticVersion) return

      set({ routesStatistic })
    } catch {
      // Secondary data: keep the last known numbers instead of failing the screen
    }
  },

  loadMoreRoutes: async () => {
    const { hasMore, isLoading, myRoutes } = get()

    if (!hasMore || isLoading) return

    const offset = myRoutes.length

    set({ isLoading: true, loadError: null })

    try {
      const page = await myRoutesApi.loadMyRoutes({
        limit: MY_ROUTES_LOAD_LIMIT,
        offset,
      })

      // The list was reloaded in the meantime, so this page no longer fits
      if (get().myRoutes.length !== offset) return

      set((state) => ({
        myRoutes: [...state.myRoutes, ...page],
        hasMore: page.length === MY_ROUTES_LOAD_LIMIT,
      }))
    } catch (error) {
      set({
        loadError: getErrorMessage(error, 'Не вдалось завантажити маршрути'),
      })
    } finally {
      set({ isLoading: false })
    }
  },

  changeIsSavedStatus: (routeId, isSaved) => {
    set((state) => ({
      myRoutes: state.myRoutes.map((route) =>
        route.id === routeId ? { ...route, isSaved } : route
      ),
    }))
  },

  // The next page offset is `myRoutes.length`, so it shrinks with the list
  removeRouteLocally: (routeId) => {
    set((state) => ({
      myRoutes: state.myRoutes.filter((route) => route.id !== routeId),
    }))

    // The route may not be loaded yet, so totals come from the server
    get().loadRoutesStatistic()
  },
}))
