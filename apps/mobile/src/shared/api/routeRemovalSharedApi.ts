import { apiClient } from './client'

export const routeRemovalSharedApi = {
  async removeRoute(routeId: string): Promise<void> {
    await apiClient.delete<void>(`/routes/${routeId}`)
  },
}
