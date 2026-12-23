import {
  apiClient,
  readStoredRefreshToken,
  updateStoredAuthTokens,
} from '@/shared/api'

export const USER_ROLES = ['admin', 'tecnico', 'usuario'] as const
export type UserRole = (typeof USER_ROLES)[number]

export type AuthUser = {
  id: number
  nombreCompleto: string
  correo: string
  rol: UserRole
}

export type LoginResponse = {
  accessToken: string
  refreshToken: string
  expiresIn: number
  usuario: AuthUser
}

export type LoginRequest = {
  correo: string
  contrasena: string
}

function isUserRole(value: unknown): value is UserRole {
  return value === 'admin' || value === 'tecnico' || value === 'usuario'
}

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) return false
  const user = value as Record<string, unknown>
  return (
    typeof user.id === 'number' &&
    typeof user.nombreCompleto === 'string' &&
    typeof user.correo === 'string' &&
    isUserRole(user.rol)
  )
}

function isLoginResponse(value: unknown): value is LoginResponse {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Record<string, unknown>
  return (
    typeof data.accessToken === 'string' &&
    data.accessToken.trim().length > 0 &&
    typeof data.refreshToken === 'string' &&
    data.refreshToken.trim().length > 0 &&
    typeof data.expiresIn === 'number' &&
    isAuthUser(data.usuario)
  )
}

export type RefreshResponse = {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

function isRefreshResponse(value: unknown): value is RefreshResponse {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Record<string, unknown>
  return (
    typeof data.accessToken === 'string' &&
    data.accessToken.trim().length > 0 &&
    typeof data.refreshToken === 'string' &&
    data.refreshToken.trim().length > 0 &&
    typeof data.expiresIn === 'number'
  )
}

export async function loginRequest(payload: LoginRequest): Promise<LoginResponse> {
  const { data } = await apiClient.post<unknown>('/auth/login', payload)
  if (!isLoginResponse(data)) {
    throw new Error('La respuesta del login no es válida')
  }
  return data
}

export async function refreshRequest(): Promise<string> {
  const refreshToken = readStoredRefreshToken()
  if (!refreshToken) {
    throw new Error('No hay refresh token para renovar la sesión')
  }

  const { data } = await apiClient.post<unknown>('/auth/refresh', {
    refreshToken,
  })

  if (!isRefreshResponse(data)) {
    throw new Error('La respuesta del refresh no es válida')
  }

  const accessToken = data.accessToken.trim()
  updateStoredAuthTokens({
    accessToken,
    refreshToken: data.refreshToken.trim(),
    expiresIn: data.expiresIn,
  })

  return accessToken
}
