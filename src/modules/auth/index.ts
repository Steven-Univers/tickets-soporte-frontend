import { setTokenRefresher } from '@/shared/api'
import { refreshRequest } from './services/login'

setTokenRefresher(refreshRequest)

export { AuthProvider, RequireAuth } from './session'
export { useAuthSession } from './useAuthSession'
export type { Session } from './authContext'
export type { AuthUser, LoginResponse } from './services/login'
