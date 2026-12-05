import { RouteListItem } from '@hiking/shared'

import { apiClient } from '@/src/shared/api/client'

export const myRatingsApi = {
  async loadMyRatedRoutes(params: {
    limit: number
    offset: number
  }): Promise<RouteListItem[]> {
    const { data } = await apiClient.get<RouteListItem[]>('/routes/my/rated', {
      params,
    })

    return data
  },
}
