export interface User {
  id: string
  phone: string
  name: string
  email: string
  role: 'user' | 'admin' | 'super_admin'
  is_active: boolean
  allowed_models: string[]
  permission_tags: string[]
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

export interface LoginResponse {
  success: boolean
  message: string
  token?: string
  user?: User
}

export interface OTPResponse {
  success: boolean
  message: string
  expires_in?: number
}
