import { apiClient } from './client'
import type { Notification } from '../types/insight'

interface NotificationsResponse { success: boolean; notifications: Notification[]; has_more: boolean }

export const notificationsApi = {
  list: (page = 1, perPage = 20) =>
    apiClient.get<NotificationsResponse>('/notifications', { params: { page, per_page: perPage } }).then(r => r.data),
  markAsRead: (ids: string[]) =>
    apiClient.put<{ success: boolean }>('/notifications/read', { ids }).then(r => r.data),
  unreadCount: () =>
    apiClient.get<{ success: boolean; count: number }>('/notifications/unread-count').then(r => r.data),
}
