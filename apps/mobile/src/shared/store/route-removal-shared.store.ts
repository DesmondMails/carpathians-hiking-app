import { create } from 'zustand'

import { useExploreStore } from '@/src/features/explore/store/explore.store'
import { useHomepageStore } from '@/src/features/homepage/store/homepage.store'
import { useMyRatingsStore } from '@/src/features/my-ratings/store/my-ratings.store'
import { useMyRoutesStore } from '@/src/features/my-routes/store/my-routes.store'
import { useSavedStore } from '@/src/features/saved/store/saved.store'

import { toast } from './toast.store'
import { routeRemovalSharedApi } from '../api/routeRemovalSharedApi'
import { getErrorMessage } from '../utils/getErrorMessage'

interface SharedRouteRemovalStore {
  removeRoute: (routeId: string) => Promise<void>
}

export const useSharedRouteRemovalStore = create<SharedRouteRemovalStore>(
  () => ({
    // Rejects on failure so the caller can keep the user on the screen
    removeRoute: async (routeId: string) => {
      try {
        await routeRemovalSharedApi.removeRoute(routeId)
      } catch (error) {
        const errMessage = getErrorMessage(
          error,
          'Не вдалось видалити маршрут.'
        )

        toast.error(errMessage)

        throw error
      }

      // The server cascades saved routes and ratings, so every list drops it
      useHomepageStore.getState().removeRouteLocally(routeId)
      useExploreStore.getState().removeRouteLocally(routeId)
      useSavedStore.getState().removeFromSaved(routeId)
      useMyRoutesStore.getState().removeRouteLocally(routeId)
      useMyRatingsStore.getState().removeRouteLocally(routeId)

      toast.success('Маршрут успішно видалений.')
    },
  })
)
