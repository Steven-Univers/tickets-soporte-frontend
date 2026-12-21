import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios'
import { API_BASE_URL } from '../config/env'
import {
  clearStoredSession,
  readStoredAccessToken,
  readStoredRefreshToken,
} from './sessionStorage'

type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

type TokenRefresher = () => Promise<string>

const REFRESH_UNAUTHORIZED_MESSAGES = new Set([
  'refresh token expired',
  'refresh token invalid',
  'refresh token reused',
])

let tokenRefresher: TokenRefresher | null = null
let refreshPromise: Promise<string> | null = null

export function setTokenRefresher(refresher: TokenRefresher | null) {
  tokenRefresher = refresher
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000,
  headers: {
    Accept: 'application/json',
  },
})

function isAuthEndpoint(url: string | undefined) {
  if (!url) return false
  return url.includes('/auth/login') || url.includes('/auth/refresh')
}

async function readErrorBody(data: unknown): Promise<Record<string, unknown> | null> {
  if (typeof Blob !== 'undefined' && data instanceof Blob) {
    try {
      const parsed: unknown = JSON.parse(await data.text())
      if (typeof parsed === 'object' && parsed !== null) {
        return parsed as Record<string, unknown>
      }
    } catch {
      return null
    }
    return null
  }

  if (typeof data === 'object' && data !== null) {
    return data as Record<string, unknown>
  }

  return null
}

function readErrorMessage(body: Record<string, unknown> | null) {
  return typeof body?.message === 'string' ? body.message.trim().toLowerCase() : ''
}

async function isExpiredAccessTokenError(error: AxiosError) {
  if (error.response?.status !== 401) return false
  const body = await readErrorBody(error.response.data)
  return readErrorMessage(body) === 'token expired'
}

async function isRefreshUnauthorized(error: unknown) {
  if (!axios.isAxiosError(error) || error.response?.status !== 401) return false
  const body = await readErrorBody(error.response.data)
  const message = readErrorMessage(body)
  return message.length === 0 || REFRESH_UNAUTHORIZED_MESSAGES.has(message)
}

function endSession() {
  clearStoredSession()
  if (window.location.pathname !== '/login') {
    window.location.replace('/login')
  }
}

async function refreshAccessToken() {
  const refreshToken = readStoredRefreshToken()
  if (!refreshToken || !tokenRefresher) {
    endSession()
    throw new Error('No hay refresh token para renovar la sesión')
  }

  return tokenRefresher()
}

function refreshAccessTokenOnce() {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

apiClient.interceptors.request.use((config) => {
  if (isAuthEndpoint(config.url)) return config

  const token = readStoredAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) {
      throw error
    }

    const config = error.config as RetryConfig
    if (config._retry || isAuthEndpoint(config.url)) {
      throw error
    }

    if (!(await isExpiredAccessTokenError(error))) {
      throw error
    }

    config._retry = true

    try {
      const accessToken = await refreshAccessTokenOnce()
      config.headers.Authorization = `Bearer ${accessToken}`
      return apiClient(config)
    } catch (refreshError) {
      if (await isRefreshUnauthorized(refreshError)) {
        endSession()
      }
      throw refreshError
    }
  },
)
