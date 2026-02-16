import { apiClient } from './client'
import type { Comment, ReactionType } from '../types/insight'

interface ReactionsResponse {
  success: boolean
  reactions: Record<ReactionType, { count: number; reacted: boolean; users: string[] }>
}
interface CommentsResponse { success: boolean; comments: Comment[] }

export const socialApi = {
  toggleReaction: (data: { target_type: string; target_id: string; reaction: ReactionType }) =>
    apiClient.post<{ success: boolean; action: 'added' | 'removed' }>('/reactions', data).then(r => r.data),
  getReactions: (targetType: string, targetId: string) =>
    apiClient.get<ReactionsResponse>(`/reactions/${targetType}/${targetId}`).then(r => r.data),
  getComments: (targetType: string, targetId: string) =>
    apiClient.get<CommentsResponse>(`/comments/${targetType}/${targetId}`).then(r => r.data),
  addComment: (data: { target_type: string; target_id: string; content: string; mentions?: string[] }) =>
    apiClient.post<{ success: boolean; comment: Comment }>('/comments', data).then(r => r.data),
  editComment: (id: string, data: { content: string }) =>
    apiClient.put<{ success: boolean }>(`/comments/${id}`, data).then(r => r.data),
  deleteComment: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/comments/${id}`).then(r => r.data),
}
