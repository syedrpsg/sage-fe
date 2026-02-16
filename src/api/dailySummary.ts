import { apiClient } from './client'

export interface DailySummaryConfig {
  id: string
  function_id: string
  template_insight_id: string
  schedule_time: string
  review_mode: boolean
  is_active: boolean
  created_at: string | null
  updated_at: string | null
}

export const dailySummaryApi = {
  listConfigs: () =>
    apiClient.get<{ success: boolean; configs: DailySummaryConfig[] }>('/daily-summary/configs').then(r => r.data),

  createConfig: (data: {
    function_id: string; template_insight_id?: string;
    schedule_time?: string; review_mode?: boolean
  }) =>
    apiClient.post<{ success: boolean; config: DailySummaryConfig }>('/daily-summary/configs', data).then(r => r.data),

  updateConfig: (id: string, data: {
    template_insight_id?: string; schedule_time?: string;
    review_mode?: boolean; is_active?: boolean
  }) =>
    apiClient.put<{ success: boolean }>(`/daily-summary/configs/${id}`, data).then(r => r.data),

  runConfig: (id: string) =>
    apiClient.post<{ success: boolean; post_id?: string; content?: string }>(`/daily-summary/configs/${id}/run`).then(r => r.data),

  listPending: () =>
    apiClient.get<{ success: boolean; drafts: { post_id: string; content: string; function_id: string; created_at: string }[] }>('/daily-summary/pending').then(r => r.data),

  approve: (postId: string) =>
    apiClient.post<{ success: boolean }>(`/daily-summary/${postId}/approve`).then(r => r.data),

  reject: (postId: string, reason?: string) =>
    apiClient.post<{ success: boolean }>(`/daily-summary/${postId}/reject`, { reason }).then(r => r.data),
}
