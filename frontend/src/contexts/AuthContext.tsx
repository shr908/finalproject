import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react'
import * as authApi from '@/api/auth'
import { setToken, getToken } from '@/api/axios'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (payload: authApi.SignupPayload) => Promise<void>
  logout: () => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthState | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null); setLoading(false); return
    }
    try {
      const u = await authApi.me()
      setUser(u)
    } catch {
      setToken(null); setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password)
    setToken(res.accessToken)
    setUser(res.user)
  }

  const signup = async (payload: authApi.SignupPayload) => {
    const res = await authApi.signup(payload)
    setToken(res.accessToken)
    setUser(res.user)
  }

  const logout = () => {
    setToken(null); setUser(null)
    window.location.href = '/login'
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
