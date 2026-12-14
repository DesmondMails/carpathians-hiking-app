import { MyRoutesStatistic, RouteListItem } from '@hiking/shared'

import { apiClient } from '@/src/shared/api/client'

export const myRoutesApi = {
  async loadMyRoutes(params: {
    limit: number
    offset: number
  }): Promise<RouteListItem[]> {
    const { data } = await apiClient.get<RouteListItem[]>('/routes/my', {
      params,
    })

    return data
  },

  async loadMyRoutesStatistic(): Promise<MyRoutesStatistic> {
    const { data } = await apiClient.get<MyRoutesStatistic>('/routes/my/stats')

    return data
  },
}
