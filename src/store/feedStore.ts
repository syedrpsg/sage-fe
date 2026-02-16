import { create } from 'zustand'
import { feedApi } from '../api/feed'
import { functionsApi } from '../api/functions'
import type { Post, Function as FnType, ContextScope } from '../types/insight'

interface FeedStore {
  posts: Post[]
  functions: FnType[]
  selectedFunction: string | null  // null = "All"
  contextScope: ContextScope
  page: number
  hasMore: boolean
  isLoading: boolean
  functionsLoaded: boolean

  loadFunctions: () => Promise<void>
  loadFeed: (reset?: boolean) => Promise<void>
  loadMore: () => Promise<void>
  setFunction: (id: string | null) => void
  setContextScope: (scope: ContextScope) => void
  createPost: (content: string, functionId: string) => Promise<boolean>
  crossPost: (sourcePostId: string, targetFunctionIds: string[], annotation: string) => Promise<boolean>
  addPostToFeed: (post: Post) => void
}

export const useFeedStore = create<FeedStore>((set, get) => ({
  posts: [],
  functions: [],
  selectedFunction: null,
  contextScope: 'BOTH',
  page: 1,
  hasMore: false,
  isLoading: false,
  functionsLoaded: false,

  loadFunctions: async () => {
    try {
      const res = await functionsApi.list()
      if (res.success) set({ functions: res.functions, functionsLoaded: true })
    } catch (err) {
      console.error('Failed to load functions:', err)
    }
  },

  loadFeed: async (reset = true) => {
    const { selectedFunction, contextScope } = get()
    set({ isLoading: true })
    try {
      const page = reset ? 1 : get().page
      const res = await feedApi.list(selectedFunction || undefined, contextScope, page)
      if (res.success) {
        set({
          posts: reset ? res.posts : [...get().posts, ...res.posts],
          hasMore: res.has_more,
          page: reset ? 1 : page,
          isLoading: false
        })
      }
    } catch (err) {
      console.error('Failed to load feed:', err)
      set({ isLoading: false })
    }
  },

  loadMore: async () => {
    const { hasMore, isLoading, page } = get()
    if (!hasMore || isLoading) return
    set({ page: page + 1 })
    get().loadFeed(false)
  },

  setFunction: (id) => {
    set({ selectedFunction: id, page: 1 })
    get().loadFeed()
  },

  setContextScope: (scope) => {
    set({ contextScope: scope, page: 1 })
    get().loadFeed()
  },

  createPost: async (content, functionId) => {
    try {
      const res = await feedApi.createPost({ content, function_id: functionId, context_scope: get().contextScope })
      if (res.success && res.post) {
        set((s) => ({ posts: [res.post, ...s.posts] }))
        return true
      }
      return false
    } catch (err) {
      console.error('Failed to create post:', err)
      return false
    }
  },

  crossPost: async (sourcePostId, targetFunctionIds, annotation) => {
    try {
      const res = await feedApi.crossPost({ source_post_id: sourcePostId, target_function_ids: targetFunctionIds, annotation })
      return res.success
    } catch (err) {
      console.error('Failed to cross-post:', err)
      return false
    }
  },

  addPostToFeed: (post) => {
    set((s) => ({ posts: [post, ...s.posts] }))
  },
}))
