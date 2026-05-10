import axios, { type AxiosError, type AxiosInstance } from 'axios'
import { clearAuthToken, getAuthToken } from '@/lib/auth-token'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:44339').replace(/\/$/, '')

export const apiClient: AxiosInstance = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 20000,
})

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      clearAuthToken()
    }
    return Promise.reject(error)
  },
)
