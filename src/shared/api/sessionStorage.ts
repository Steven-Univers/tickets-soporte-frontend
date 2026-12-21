export const AUTH_SESSION_KEY = 'tickets-soporte.session'

export type StoredAuthTokens = {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

function readStoredSessionRecord(): Record<string, unknown> | null {
  try {
    const raw = sessionStorage.getItem(AUTH_SESSION_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return null
    return parsed as Record<string, unknown>
  } catch {
    return null
  }
}

export function subscribeStoredSession(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function readStoredAccessToken(): string | null {
  const session = readStoredSessionRecord()
  if (!session || typeof session.accessToken !== 'string') return null
  const token = session.accessToken.trim()
  return token || null
}

export function readStoredRefreshToken(): string | null {
  const session = readStoredSessionRecord()
  if (!session || typeof session.refreshToken !== 'string') return null
  const token = session.refreshToken.trim()
  return token || null
}

export function writeStoredSession(session: unknown) {
  sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session))
  emit()
}

export function updateStoredAuthTokens(tokens: StoredAuthTokens) {
  const session = readStoredSessionRecord()
  if (!session) return

  writeStoredSession({
    ...session,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: tokens.expiresIn,
  })
}

export function clearStoredSession() {
  sessionStorage.removeItem(AUTH_SESSION_KEY)
  emit()
}
