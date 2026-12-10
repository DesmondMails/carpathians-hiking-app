import { useEffect } from 'react'

import { useRouter } from 'expo-router'

import { MyRoutesList } from '@/src/features/my-routes/components'
import { MY_ROUTES_HEADER_STATS_MOCK } from '@/src/features/my-routes/constants'
import { useMyRoutesStore } from '@/src/features/my-routes/store/my-routes.store'
import { RouteCollectionLayout } from '@/src/shared/components'

export default function MyRoutesScreen() {
  const router = useRouter()
  const loadMyRoutes = useMyRoutesStore((s) => s.loadMyRoutes)

  useEffect(() => {
    loadMyRoutes()
  }, [loadMyRoutes])

  return (
    <RouteCollectionLayout
      title='Мої маршрути'
      stats={MY_ROUTES_HEADER_STATS_MOCK}
      onBack={() => router.back()}
      renderList={(listProps) => <MyRoutesList {...listProps} />}
    />
  )
}
