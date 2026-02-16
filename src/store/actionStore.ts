import { create } from 'zustand'
import { actionsApi } from '../api/actions'
import type { ActionItem } from '../types/insight'

type ActionFilter = 'my' | 'assigned' | 'all_open' | 'resolved'
type ActionSort = 'created_at' | 'priority' | 'due_date'

interface ActionStore {
  actions: ActionItem[]
  filter: ActionFilter
  sortBy: ActionSort
  isLoading: boolean
  hasMore: boolean
  page: number
  functionId: string | null

  loadActions: (reset?: boolean) => Promise<void>
  setFilter: (f: ActionFilter) => void
  setSort: (s: ActionSort) => void
  setFunctionId: (id: string | null) => void
  createAction: (data: Parameters<typeof actionsApi.create>[0]) => Promise<ActionItem | null>
  updateAction: (id: string, data: Parameters<typeof actionsApi.update>[1]) => Promise<boolean>
}

export const useActionStore = create<ActionStore>((set, get) => ({
  actions: [],
  filter: 'all_open',
  sortBy: 'created_at',
  isLoading: false,
  hasMore: false,
  page: 1,
  functionId: null,

  loadActions: async (reset = true) => {
    const { filter, sortBy, functionId } = get()
    set({ isLoading: true })
    try {
      const page = reset ? 1 : get().page
      const res = await actionsApi.list({
        filter, sort: sortBy, page,
        function_id: functionId || undefined,
        per_page: 20
      })
      if (res.success) {
        set({
          actions: reset ? res.actions : [...get().actions, ...res.actions],
          hasMore: res.has_more,
          page: reset ? 1 : page,
          isLoading: false
        })
      }
    } catch (err) {
      console.error('Failed to load actions:', err)
      set({ isLoading: false })
    }
  },

  setFilter: (filter) => {
    set({ filter, page: 1 })
    get().loadActions()
  },

  setSort: (sortBy) => {
    set({ sortBy, page: 1 })
    get().loadActions()
  },

  setFunctionId: (id) => {
    set({ functionId: id, page: 1 })
    get().loadActions()
  },

  createAction: async (data) => {
    try {
      const res = await actionsApi.create(data)
      if (res.success) {
        set((s) => ({ actions: [res.action, ...s.actions] }))
        return res.action
      }
      return null
    } catch (err) {
      console.error('Failed to create action:', err)
      return null
    }
  },

  updateAction: async (id, data) => {
    try {
      const res = await actionsApi.update(id, data)
      if (res.success) {
        // Reload to get fresh data
        get().loadActions()
        return true
      }
      return false
    } catch (err) {
      console.error('Failed to update action:', err)
      return false
    }
  },
}))
