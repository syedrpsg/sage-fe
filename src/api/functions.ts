import { apiClient } from './client'
import type { Function as FnType } from '../types/insight'

interface FunctionsResponse { success: boolean; functions: FnType[] }

export const functionsApi = {
  list: () =>
    apiClient.get<FunctionsResponse>('/functions').then(r => r.data),
  create: (data: Partial<FnType>) =>
    apiClient.post<{ success: boolean; function: FnType }>('/functions', data).then(r => r.data),
  update: (id: string, data: Partial<FnType>) =>
    apiClient.put<{ success: boolean }>(`/functions/${id}`, data).then(r => r.data),
}
