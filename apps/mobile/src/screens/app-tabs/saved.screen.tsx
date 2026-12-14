import { useEffect } from 'react'

import { SavedList } from '@/src/features/saved/components'
import { useSavedStore } from '@/src/features/saved/store/saved.store'
import {
  buildRouteCollectionStats,
  RouteCollectionLayout,
} from '@/src/shared/components'
import { formatDistance, formatElevation } from '@/src/shared/formatters'

export default function SavedScreen() {
  const loadSavedRoutes = useSavedStore((s) => s.loadSavedRoutes)
  const routesStatistic = useSavedStore((s) => s.routesStatistic)

  const stats = buildRouteCollectionStats([
    { value: routesStatistic?.routesCount, label: 'маршрутів' },
    {
      value: routesStatistic?.routesLengthSumM,
      label: 'разом',
      format: formatDistance,
    },
    {
      value: routesStatistic?.routesElevationSumM,
      label: 'набору висоти',
      format: formatElevation,
    },
  ])

  useEffect(() => {
    loadSavedRoutes()
  }, [loadSavedRoutes])

  return (
    <RouteCollectionLayout
      title='Збережені'
      stats={stats}
      renderList={(listProps) => <SavedList {...listProps} />}
    />
  )
}
