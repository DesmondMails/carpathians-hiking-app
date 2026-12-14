import { useEffect } from 'react'

import { useRouter } from 'expo-router'

import { MyRoutesList } from '@/src/features/my-routes/components'
import { useMyRoutesStore } from '@/src/features/my-routes/store/my-routes.store'
import {
  buildRouteCollectionStats,
  RouteCollectionLayout,
} from '@/src/shared/components'
import { formatDistance, formatElevation } from '@/src/shared/formatters'

export default function MyRoutesScreen() {
  const router = useRouter()
  const loadMyRoutes = useMyRoutesStore((s) => s.loadMyRoutes)
  const routesStatistic = useMyRoutesStore((s) => s.routesStatistic)

  const stats = buildRouteCollectionStats([
    { value: routesStatistic?.routesCount, label: 'маршрути' },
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
    loadMyRoutes()
  }, [loadMyRoutes])

  return (
    <RouteCollectionLayout
      title='Мої маршрути'
      stats={stats}
      onBack={() => router.back()}
      renderList={(listProps) => <MyRoutesList {...listProps} />}
    />
  )
}
