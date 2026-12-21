import { createContext } from 'react'
import type { AuthUser } from './services/login'

export type Session = {
  correo: string
  accessToken: string
  refreshToken: string
  expiresIn: number
  usuario: AuthUser
}

export type AuthContextValue = {
  session: Session | null
  login: (session: Session) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
