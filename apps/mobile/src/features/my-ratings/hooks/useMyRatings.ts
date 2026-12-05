import { useMyRatingsStore } from '../store/my-ratings.store'

export const useMyRatings = () => {
  const ratedRoutes = useMyRatingsStore((state) => state.ratedRoutes)
  const isLoading = useMyRatingsStore((state) => state.isLoading)
  const hasMore = useMyRatingsStore((state) => state.hasMore)
  const loadError = useMyRatingsStore((state) => state.loadError)
  const loadMoreRatedRoutes = useMyRatingsStore(
    (state) => state.loadMoreRatedRoutes
  )

  return { ratedRoutes, isLoading, hasMore, loadError, loadMoreRatedRoutes }
}
