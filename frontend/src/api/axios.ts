import axios, { AxiosError, AxiosInstance } from 'axios'
import toast from 'react-hot-toast'

const TOKEN_KEY = 'tm_access_token'

export const setToken = (token: string | null) => {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY)

const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError<any>) => {
    const status = err.response?.status
    const data = err.response?.data
    const msg = (data && (data.message || (data.errors && JSON.stringify(data.errors))))
      || err.message
      || 'Request failed'
    if (status === 401) {
      setToken(null)
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    } else if (status && status >= 400) {
      toast.error(msg)
    }
    return Promise.reject(err)
  }
)

export default api
