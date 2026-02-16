import { apiClient } from './client'
import type { Post } from '../types/insight'

interface FeedResponse { success: boolean; posts: Post[]; has_more: boolean }
interface PreviewResponse { success: boolean; summary: string; detected_function: string }
interface ShareResponse { success: boolean; post: Post; detected_function: string }

export const feedApi = {
  list: (functionId?: string, contextScope?: string, page = 1, perPage = 20) =>
    apiClient.get<FeedResponse>('/feed', {
      params: { function_id: functionId, context_scope: contextScope, page, per_page: perPage }
    }).then(r => r.data),
  createPost: (data: { content: string; function_id: string; context_scope?: string }) =>
    apiClient.post<{ success: boolean; post: Post }>('/feed/posts', data).then(r => r.data),
  crossPost: (data: { source_post_id: string; target_function_ids: string[]; annotation: string }) =>
    apiClient.post<{ success: boolean }>('/feed/cross-post', data).then(r => r.data),
  previewChatSummary: (data: { conversation_id: string }) =>
    apiClient.post<PreviewResponse>('/feed/preview-chat-summary', data).then(r => r.data),
  shareFromChat: (data: { conversation_id: string; function_id: string; context_scope?: string; user_summary?: string }) =>
    apiClient.post<ShareResponse>('/feed/share-from-chat', data).then(r => r.data),
}
