import apiClient from './client'
import type { Conversation, FileUpload, UserPulse } from '../types/chat'
import type { AvailableConfig } from '../types/config'

export const chatApi = {
  getAvailableConfigs: async (): Promise<{ success: boolean; configs: AvailableConfig[] }> => {
    const response = await apiClient.get('/chat/available-configs')
    return response.data
  },

  listConversations: async (): Promise<{ success: boolean; conversations: Conversation[] }> => {
    const response = await apiClient.get('/chat/conversations')
    return response.data
  },

  createConversation: async (modelConfigId?: string): Promise<{ success: boolean; conversation: Conversation }> => {
    const response = await apiClient.post('/chat/conversations', { model_config_id: modelConfigId })
    return response.data
  },

  getConversation: async (id: string): Promise<{ success: boolean; conversation: Conversation }> => {
    const response = await apiClient.get(`/chat/conversations/${id}`)
    return response.data
  },

  deleteConversation: async (id: string): Promise<{ success: boolean }> => {
    const response = await apiClient.delete(`/chat/conversations/${id}`)
    return response.data
  },

  updateTitle: async (id: string, title: string): Promise<{ success: boolean; title: string }> => {
    const response = await apiClient.put(`/chat/conversations/${id}/title`, { title })
    return response.data
  },

  // Returns EventSource URL for streaming
  getMessageStreamUrl: (conversationId: string): string => {
    return `${apiClient.defaults.baseURL}/chat/conversations/${conversationId}/messages`
  },

  getUploadUrl: async (
    conversationId: string,
    fileName: string,
    fileType: string,
    fileSize: number
  ): Promise<{ success: boolean } & FileUpload> => {
    const response = await apiClient.post(`/chat/conversations/${conversationId}/upload`, {
      file_name: fileName,
      file_type: fileType,
      file_size: fileSize,
    })
    return response.data
  },

  getUserPulse: async (): Promise<{ success: boolean } & UserPulse> => {
    const response = await apiClient.get('/sage/user-pulse')
    return response.data
  },
}
