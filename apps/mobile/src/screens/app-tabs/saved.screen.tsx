import { useEffect } from 'react'

import { SavedList } from '@/src/features/saved/components'
import { SAVED_HEADER_STATS_MOCK } from '@/src/features/saved/constants'
import { useSavedStore } from '@/src/features/saved/store/saved.store'
import { RouteCollectionLayout } from '@/src/shared/components'

export default function SavedScreen() {
  const loadSavedRoutes = useSavedStore((s) => s.loadSavedRoutes)

  useEffect(() => {
    loadSavedRoutes()
  }, [loadSavedRoutes])

  return (
    <RouteCollectionLayout
      title='Збережені'
      stats={SAVED_HEADER_STATS_MOCK}
      renderList={(listProps) => <SavedList {...listProps} />}
    />
  )
}
