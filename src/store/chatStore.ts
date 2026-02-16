import { create } from 'zustand'
import { chatApi } from '../api/chat'
import type { Conversation } from '../types/chat'
import type { AvailableConfig } from '../types/config'

interface ChatStore {
  conversations: Conversation[]
  activeConversationId: string | null
  loaded: boolean
  selectedConfigId: string | null
  availableConfigs: AvailableConfig[]
  configsLoaded: boolean
  loadConversations: () => Promise<void>
  setActive: (id: string | null) => void
  addConversation: () => Promise<Conversation | null>
  removeConversation: (id: string) => Promise<void>
  updateConversationTitle: (id: string, title: string) => void
  setSelectedConfig: (id: string) => void
  loadAvailableConfigs: () => Promise<void>
}

export const useChatStore = create<ChatStore>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  loaded: false,
  selectedConfigId: null,
  availableConfigs: [],
  configsLoaded: false,

  loadConversations: async () => {
    try {
      const response = await chatApi.listConversations()
      if (response.success) {
        set({ conversations: response.conversations, loaded: true })
      } else {
        set({ loaded: true })
      }
    } catch (err) {
      console.error('Failed to load conversations:', err)
      set({ loaded: true })
    }
  },

  setActive: (id) => set({ activeConversationId: id }),

  addConversation: async () => {
    try {
      const configId = get().selectedConfigId || undefined
      const response = await chatApi.createConversation(configId)
      if (response.success) {
        set((state) => ({
          conversations: [response.conversation, ...state.conversations],
          activeConversationId: response.conversation.id,
        }))
        return response.conversation
      }
    } catch (err) {
      console.error('Failed to create conversation:', err)
    }
    return null
  },

  removeConversation: async (id) => {
    // Optimistic: remove from UI immediately
    set((state) => ({
      conversations: state.conversations.filter((c) => c.id !== id),
      activeConversationId: state.activeConversationId === id ? null : state.activeConversationId,
    }))
    try {
      await chatApi.deleteConversation(id)
    } catch (err) {
      console.error('Failed to delete conversation:', err)
    }
  },

  updateConversationTitle: (id, title) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, title } : c
      ),
    }))
  },

  setSelectedConfig: (id) => set({ selectedConfigId: id }),

  loadAvailableConfigs: async () => {
    try {
      const response = await chatApi.getAvailableConfigs()
      if (response.success) {
        const configs = response.configs
        // Auto-select: default config, or first if only one
        const defaultConfig = configs.find((c) => c.is_default)
        const autoSelect = defaultConfig?.id || configs[0]?.id || null
        set({
          availableConfigs: configs,
          configsLoaded: true,
          selectedConfigId: get().selectedConfigId || autoSelect,
        })
      } else {
        set({ configsLoaded: true })
      }
    } catch (err) {
      console.error('Failed to load available configs:', err)
      set({ configsLoaded: true })
    }
  },
}))
