import { setTokenRefresher } from '@/shared/api'
import { refreshRequest } from './services/login'

setTokenRefresher(refreshRequest)

export {
  AuthProvider,
  RequireAdmin,
  RequireAuth,
  RequireMisTickets,
  RequireStaff,
  RequireUsuario,
} from './session'
export { useAuthSession } from './useAuthSession'
export {
  canAccessMisTickets,
  canAccessStaffViews,
  canAccessTicketForm,
  homePathForRole,
} from './roleAccess'
export type { Session } from './authContext'
export type { AuthUser, LoginResponse, UserRole } from './services/login'
