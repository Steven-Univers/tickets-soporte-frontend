import { useContext } from 'react'
import { AuthContext } from './authContext'

export function useAuthSession() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthSession debe usarse dentro de AuthProvider')
  }
  return context
}
