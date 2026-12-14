import { useEffect } from 'react'

import { useRouter } from 'expo-router'

import { MyRatingsList } from '@/src/features/my-ratings/components'
import { useMyRatingsStore } from '@/src/features/my-ratings/store/my-ratings.store'
import {
  buildRouteCollectionStats,
  RouteCollectionLayout,
} from '@/src/shared/components'
import { formatRating } from '@/src/shared/formatters'

export default function MyRatingsScreen() {
  const router = useRouter()
  const loadRatedRoutes = useMyRatingsStore((s) => s.loadRatedRoutes)
  const ratingsStatistic = useMyRatingsStore((s) => s.ratingsStatistic)

  // "з відгуком" from the mock is left out: ratings have no review text yet
  const stats = buildRouteCollectionStats([
    { value: ratingsStatistic?.ratingsCount, label: 'оцінок' },
    {
      value: ratingsStatistic?.myRatingAverage,
      label: 'середня оцінка',
      format: formatRating,
    },
  ])

  useEffect(() => {
    loadRatedRoutes()
  }, [loadRatedRoutes])

  return (
    <RouteCollectionLayout
      title='Мої оцінки'
      stats={stats}
      onBack={() => router.back()}
      renderList={(listProps) => <MyRatingsList {...listProps} />}
    />
  )
}
