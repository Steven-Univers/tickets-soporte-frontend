import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  AUTH_SESSION_KEY,
  clearApiCache,
  clearStoredSession,
  subscribeStoredSession,
  writeStoredSession,
} from '@/shared/api'
import { AuthContext, type Session } from './authContext'
import { homePathForRole } from './roleAccess'
import { USER_ROLES, type AuthUser, type UserRole } from './services/login'
import { useAuthSession } from './useAuthSession'
import { isValidCorreo, sanitizeCorreo } from './utils/sanitize'

function isUserRole(value: unknown): value is UserRole {
  return USER_ROLES.includes(value as UserRole)
}

function readAuthUser(value: unknown): AuthUser | null {
  if (typeof value !== 'object' || value === null) return null
  const user = value as Record<string, unknown>
  if (
    typeof user.id !== 'number' ||
    typeof user.nombreCompleto !== 'string' ||
    typeof user.correo !== 'string' ||
    !isUserRole(user.rol)
  ) {
    return null
  }
  const correo = sanitizeCorreo(user.correo).toLowerCase()
  if (!isValidCorreo(correo)) return null
  return {
    id: user.id,
    nombreCompleto: user.nombreCompleto,
    correo,
    rol: user.rol,
  }
}

function readSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(AUTH_SESSION_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return null

    const data = parsed as Record<string, unknown>
    if (
      typeof data.correo !== 'string' ||
      typeof data.accessToken !== 'string' ||
      typeof data.refreshToken !== 'string' ||
      typeof data.expiresIn !== 'number'
    ) {
      return null
    }

    const correo = sanitizeCorreo(data.correo).toLowerCase()
    const accessToken = data.accessToken.trim()
    const refreshToken = data.refreshToken.trim()
    const usuario = readAuthUser(data.usuario)
    if (!isValidCorreo(correo) || !accessToken || !refreshToken || !usuario) {
      return null
    }

    return {
      correo,
      accessToken,
      refreshToken,
      expiresIn: data.expiresIn,
      usuario,
    }
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession)

  useEffect(() => {
    return subscribeStoredSession(() => {
      setSession(readSession())
    })
  }, [])

  const login = useCallback((next: Session) => {
    const correo = sanitizeCorreo(next.correo).toLowerCase()
    const stored: Session = {
      correo,
      accessToken: next.accessToken,
      refreshToken: next.refreshToken,
      expiresIn: next.expiresIn,
      usuario: {
        ...next.usuario,
        correo: sanitizeCorreo(next.usuario.correo).toLowerCase(),
      },
    }
    writeStoredSession(stored)
    setSession(stored)
  }, [])

  const logout = useCallback(() => {
    clearStoredSession()
    clearApiCache()
    setSession(null)
  }, [])

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function RequireAuth() {
  const { session } = useAuthSession()
  const location = useLocation()

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

function RequireRoles({ allow }: { allow: readonly UserRole[] }) {
  const { session } = useAuthSession()

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (!allow.includes(session.usuario.rol)) {
    return <Navigate to={homePathForRole(session.usuario.rol)} replace />
  }

  return <Outlet />
}

export function RequireAdmin() {
  return <RequireRoles allow={['admin']} />
}

export function RequireStaff() {
  return <RequireRoles allow={['admin', 'tecnico']} />
}

export function RequireMisTickets() {
  return <RequireRoles allow={['admin', 'tecnico', 'usuario']} />
}

export function RequireUsuario() {
  return <RequireRoles allow={['usuario']} />
}
