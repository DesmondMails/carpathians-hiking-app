import { useEffect } from 'react'

import { useRouter } from 'expo-router'

import { MyRatingsList } from '@/src/features/my-ratings/components'
import { MY_RATINGS_HEADER_STATS_MOCK } from '@/src/features/my-ratings/constants'
import { useMyRatingsStore } from '@/src/features/my-ratings/store/my-ratings.store'
import { RouteCollectionLayout } from '@/src/shared/components'

export default function MyRatingsScreen() {
  const router = useRouter()
  const loadRatedRoutes = useMyRatingsStore((s) => s.loadRatedRoutes)

  useEffect(() => {
    loadRatedRoutes()
  }, [loadRatedRoutes])

  return (
    <RouteCollectionLayout
      title='Мої оцінки'
      stats={MY_RATINGS_HEADER_STATS_MOCK}
      onBack={() => router.back()}
      renderList={(listProps) => <MyRatingsList {...listProps} />}
    />
  )
}
