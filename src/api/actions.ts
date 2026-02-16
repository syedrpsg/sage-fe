import { apiClient } from './client'
import type { ActionItem, ActionStatus, ActionPriority } from '../types/insight'

interface ActionsResponse { success: boolean; actions: ActionItem[]; has_more: boolean }
interface ActionResponse { success: boolean; action: ActionItem }
interface ExtractResponse {
  success: boolean
  suggestion: { title: string; description: string; priority: ActionPriority; suggested_due_days: number }
}

export const actionsApi = {
  list: (params: { filter?: string; function_id?: string; sort?: string; page?: number; per_page?: number }) =>
    apiClient.get<ActionsResponse>('/actions', { params }).then(r => r.data),
  create: (data: {
    title: string; description?: string; assigned_to?: string; priority?: ActionPriority;
    due_date?: string; function_id: string; context_scope?: string;
    source_type?: string; source_id?: string; source_item_index?: number
  }) =>
    apiClient.post<ActionResponse>('/actions', data).then(r => r.data),
  get: (id: string) =>
    apiClient.get<ActionResponse>(`/actions/${id}`).then(r => r.data),
  update: (id: string, data: {
    status?: ActionStatus; assigned_to?: string; priority?: ActionPriority;
    due_date?: string; resolution_note?: string
  }) =>
    apiClient.put<{ success: boolean }>(`/actions/${id}`, data).then(r => r.data),
  addComment: (id: string, data: { content: string; mentions?: string[] }) =>
    apiClient.post<{ success: boolean }>(`/actions/${id}/comment`, data).then(r => r.data),
  extractFromPost: (data: { post_id: string; content: string }) =>
    apiClient.post<ExtractResponse>('/actions/extract-from-post', data).then(r => r.data),
}
