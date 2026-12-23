import type { UserRole } from './services/login'

export function homePathForRole(rol: UserRole) {
  return rol === 'usuario' ? '/reportar' : '/inicio'
}

export function canAccessMisTickets(rol: UserRole) {
  return rol === 'admin' || rol === 'tecnico' || rol === 'usuario'
}

export function canAccessTicketForm(rol: UserRole) {
  return rol === 'usuario'
}

export function canAccessStaffViews(rol: UserRole) {
  return rol === 'admin' || rol === 'tecnico'
}
