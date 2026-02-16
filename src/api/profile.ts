import apiClient from './client'
import type { ProfileResponse } from '../types/profile'

export interface SimpleUser {
  id: string
  name: string
  primary_function: string
}

export const profileApi = {
  getProfile: async (): Promise<ProfileResponse> => {
    const response = await apiClient.get('/sage/profile')
    return response.data
  },

  refreshProfile: async (): Promise<ProfileResponse> => {
    const response = await apiClient.post('/sage/profile/refresh')
    return response.data
  },

  confirmObservation: async (id: string, confirmed: boolean): Promise<{ success: boolean }> => {
    const response = await apiClient.post(`/sage/profile/observations/${id}/confirm`, { confirmed })
    return response.data
  },

  refineObservation: async (id: string, content: string): Promise<{ success: boolean; content: string }> => {
    const response = await apiClient.put(`/sage/profile/observations/${id}/refine`, { content })
    return response.data
  },

  listUsersSimple: async (): Promise<{ success: boolean; users: SimpleUser[] }> => {
    const response = await apiClient.get('/sage/users/list-simple')
    return response.data
  },
}
