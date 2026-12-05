import { useRouteStore } from '../store/route.store'

export const useRoute = () => {
  const activeRouteId = useRouteStore((state) => state.activeRouteId)
  const isLoading = useRouteStore((state) => state.isLoading)
  const isFeaturedPoisLoading = useRouteStore(
    (state) => state.isFeaturedPoisLoading,
  )
  const featuredPoisError = useRouteStore(
    (state) => state.reEnrichmentError ?? state.featuredPoisError,
  )
  const featuredPoiMarkers = useRouteStore((state) => state.featuredPoiMarkers)
  const allPoiMarkers = useRouteStore((state) => state.allPoiMarkers)
  const poiStatus = useRouteStore((state) => state.poiStatus)
  const route = useRouteStore((state) => state.route)
  const setActiveRouteId = useRouteStore((state) => state.setActiveRouteId)
  const loadRoute = useRouteStore((state) => state.loadRoute)
  const loadRoutePois = useRouteStore((state) => state.loadRoutePois)
  const loadFeaturedRoutePois = useRouteStore(
    (state) => state.loadFeaturedRoutePois,
  )
  const loadGpxUrl = useRouteStore((state) => state.loadGpxUrl)
  const reEnrichRoutePois = useRouteStore((state) => state.reEnrichRoutePois)
  const rateRoute = useRouteStore((state) => state.rateRoute)

  return {
    activeRouteId,
    isLoading,
    isFeaturedPoisLoading,
    featuredPoiMarkers,
    featuredPoisError,
    allPoiMarkers,
    poiStatus,
    route,
    setActiveRouteId,
    loadRoute,
    loadRoutePois,
    loadFeaturedRoutePois,
    loadGpxUrl,
    reEnrichRoutePois,
    rateRoute,
  }
}
