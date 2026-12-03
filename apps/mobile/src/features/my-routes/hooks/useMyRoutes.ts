import { useMyRoutesStore } from '../store/my-routes.store'

export const useMyRoutes = () => {
  const myRoutes = useMyRoutesStore((state) => state.myRoutes)
  const isLoading = useMyRoutesStore((state) => state.isLoading)
  const hasMore = useMyRoutesStore((state) => state.hasMore)
  const loadError = useMyRoutesStore((state) => state.loadError)
  const loadMoreRoutes = useMyRoutesStore((state) => state.loadMoreRoutes)

  return { myRoutes, isLoading, hasMore, loadError, loadMoreRoutes }
}
