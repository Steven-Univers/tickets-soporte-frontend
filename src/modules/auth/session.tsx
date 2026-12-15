import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { isValidCorreo, sanitizeCorreo } from './utils/sanitize'

const STORAGE_KEY = 'tickets-soporte.session'

type Session = {
  correo: string
}

type AuthContextValue = {
  session: Session | null
  login: (correo: string) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('correo' in parsed) ||
      typeof parsed.correo !== 'string'
    ) {
      return null
    }
    const correo = sanitizeCorreo(parsed.correo).toLowerCase()
    if (!isValidCorreo(correo)) return null
    return { correo }
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession)

  const login = useCallback((correo: string) => {
    const next = { correo: sanitizeCorreo(correo).toLowerCase() }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSession(next)
  }, [])

  const value = useMemo(() => ({ session, login }), [session, login])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthSession() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthSession debe usarse dentro de AuthProvider')
  }
  return context
}

export function RequireAuth() {
  const { session } = useAuthSession()
  const location = useLocation()

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
