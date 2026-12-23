import { USER_ROLE_LABEL, type UserRole } from '../types/types'

export function displayRole(rol: UserRole) {
  return USER_ROLE_LABEL[rol]
}

/** Convierte ISO o fecha SQL a DD/MM/YYYY. */
export function formatFechaCreacion(value: string): string {
  const iso = value.slice(0, 10)
  const [year, month, day] = iso.split('-')
  if (!year || !month || !day) return value
  return `${day}/${month}/${year}`
}
