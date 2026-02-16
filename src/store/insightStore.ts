import { create } from 'zustand'
import { insightsApi } from '../api/insights'
import type { Insight } from '../types/insight'

type FilterType = 'all' | 'my' | 'scheduled' | 'drafts' | 'published'
type SortType = 'updated_at' | 'created_at'

interface InsightStore {
  insights: Insight[]
  loaded: boolean
  filter: FilterType
  sort: SortType
  setFilter: (f: FilterType) => void
  setSort: (s: SortType) => void
  loadInsights: () => Promise<void>
  removeInsight: (id: string) => void
}

export const useInsightStore = create<InsightStore>((set, get) => ({
  insights: [],
  loaded: false,
  filter: 'all',
  sort: 'updated_at',

  setFilter: (filter) => {
    set({ filter })
    get().loadInsights()
  },

  setSort: (sort) => {
    set({ sort })
    get().loadInsights()
  },

  loadInsights: async () => {
    try {
      const { filter, sort } = get()
      const response = await insightsApi.list(filter, sort)
      if (response.success) {
        set({ insights: response.insights, loaded: true })
      }
    } catch (err) {
      console.error('Failed to load insights:', err)
    }
  },

  removeInsight: (id) => {
    set((state) => ({
      insights: state.insights.filter((i) => i.id !== id),
    }))
  },
}))
