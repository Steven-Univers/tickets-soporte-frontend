export const USER_ROLES = ['admin', 'tecnico', 'usuario'] as const
export type UserRole = (typeof USER_ROLES)[number]

export const USER_STATUSES = ['Activo', 'Inactivo'] as const
export type UserStatus = (typeof USER_STATUSES)[number]

export type ManagedUser = {
  id: string
  estatus: UserStatus
  nombre: string
  correo: string
  rol: UserRole
  fechaCreacion: string
}

export type CreateUserPayload = {
  nombre: string
  correo: string
  contrasena: string
  rol: UserRole
}

export type CreateUserFormValues = {
  nombre: string
  correo: string
  contrasena: string
  rol: UserRole | ''
}

export const USER_ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Administrador',
  tecnico: 'Técnico',
  usuario: 'Usuario',
}

export const USER_ROLE_OPTIONS = USER_ROLES.map((rol) => ({
  value: rol,
  label: USER_ROLE_LABEL[rol],
}))

export type UserSearchColumn = 'all' | 'nombre' | 'rol' | 'fecha' | 'correo'

export type UserColumnFilters = {
  estatus: string[]
  rol: string[]
  fecha: string[]
  fechaDesde: string
  fechaHasta: string
}
