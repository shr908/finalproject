import api from './axios'
import type { AuthResponse, User } from '@/types'

export interface SignupPayload {
  firstName: string
  lastName: string
  email: string
  password: string
  organizationCode?: string
  organizationName?: string
}

export const signup = (payload: SignupPayload) =>
  api.post<AuthResponse>('/auth/signup', payload).then((r) => r.data)

export const login = (email: string, password: string) =>
  api.post<AuthResponse>('/auth/login', { email, password }).then((r) => r.data)

export const me = () => api.get<User>('/auth/me').then((r) => r.data)
