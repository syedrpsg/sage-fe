import { create } from 'zustand'
import { notificationsApi } from '../api/notifications'
import type { Notification } from '../types/insight'

interface NotificationStore {
  notifications: Notification[]
  unreadCount: number
  isOpen: boolean
  isLoading: boolean
  hasMore: boolean
  page: number

  loadNotifications: (reset?: boolean) => Promise<void>
  loadUnreadCount: () => Promise<void>
  markAsRead: (ids: string[]) => Promise<void>
  setOpen: (open: boolean) => void
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isOpen: false,
  isLoading: false,
  hasMore: false,
  page: 1,

  loadNotifications: async (reset = true) => {
    set({ isLoading: true })
    try {
      const page = reset ? 1 : get().page
      const res = await notificationsApi.list(page)
      if (res.success) {
        set({
          notifications: reset ? res.notifications : [...get().notifications, ...res.notifications],
          hasMore: res.has_more,
          page: reset ? 1 : page,
          isLoading: false
        })
      }
    } catch (err) {
      console.error('Failed to load notifications:', err)
      set({ isLoading: false })
    }
  },

  loadUnreadCount: async () => {
    try {
      const res = await notificationsApi.unreadCount()
      if (res.success) set({ unreadCount: res.count })
    } catch (err) {
      console.error('Failed to load unread count:', err)
    }
  },

  markAsRead: async (ids) => {
    try {
      await notificationsApi.markAsRead(ids)
      set((s) => ({
        notifications: s.notifications.map(n => ids.includes(n.id) ? { ...n, is_read: true } : n),
        unreadCount: Math.max(0, s.unreadCount - ids.length)
      }))
    } catch (err) {
      console.error('Failed to mark as read:', err)
    }
  },

  setOpen: (isOpen) => {
    set({ isOpen })
    if (isOpen) get().loadNotifications()
  },
}))
