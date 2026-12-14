import { RoutesMapResponse, SearchRoutePayload } from '@hiking/shared'

import { apiClient } from '@/src/shared/api/client'

import { MapBbox } from '../types'

type RoutesMapFilters = Omit<SearchRoutePayload, 'limit' | 'offset'>

export const routesMapApi = {
  async loadRoutesMap(
    filters: RoutesMapFilters,
    bbox?: MapBbox
  ): Promise<RoutesMapResponse> {
    const { data } = await apiClient.get<RoutesMapResponse>('/routes/map', {
      params: {
        ...filters,
        ...bbox,
        difficulty: filters.difficulty?.length
          ? filters.difficulty.join(',')
          : undefined,
      },
    })

    return data
  },
}
