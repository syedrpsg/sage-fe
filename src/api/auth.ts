import apiClient from './client'
import type { LoginResponse, OTPResponse, User } from '../types/auth'

export const authApi = {
  sendOTP: async (phone: string): Promise<OTPResponse> => {
    const response = await apiClient.post('/auth/send-otp', { phone })
    return response.data
  },

  verifyOTP: async (phone: string, otp: string): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/verify-otp', { phone, otp })
    return response.data
  },

  getMe: async (): Promise<{ success: boolean; user: User }> => {
    const response = await apiClient.get('/auth/me')
    return response.data
  },

  logout: async (): Promise<{ success: boolean }> => {
    const response = await apiClient.post('/auth/logout')
    return response.data
  },
}
