import { apiClient } from '@/shared'
import {
  USER_ROLES,
  USER_STATUSES,
  type CreateUserPayload,
  type ManagedUser,
  type UserRole,
  type UserStatus,
} from '../types/types'
import { formatFechaCreacion } from '../utils/display'

function isUserRole(value: unknown): value is UserRole {
  return USER_ROLES.includes(value as UserRole)
}

function isUserStatus(value: unknown): value is UserStatus {
  return USER_STATUSES.includes(value as UserStatus)
}

function toManagedUser(value: unknown): ManagedUser | null {
  if (typeof value !== 'object' || value === null) return null
  const user = value as Record<string, unknown>
  const nombre =
    typeof user.nombreCompleto === 'string'
      ? user.nombreCompleto
      : typeof user.nombre === 'string'
        ? user.nombre
        : null

  if (
    typeof user.id !== 'number' ||
    !nombre ||
    typeof user.correo !== 'string' ||
    !isUserRole(user.rol) ||
    !isUserStatus(user.estatus) ||
    typeof user.fechaCreacion !== 'string'
  ) {
    return null
  }

  return {
    id: String(user.id),
    estatus: user.estatus,
    nombre,
    correo: user.correo,
    rol: user.rol,
    fechaCreacion: formatFechaCreacion(user.fechaCreacion),
  }
}

export async function listUsers(): Promise<ManagedUser[]> {
  const { data } = await apiClient.get<unknown>('/usuarios')
  if (!Array.isArray(data)) {
    throw new Error('La respuesta de usuarios no es válida')
  }

  const users = data.map(toManagedUser)
  if (users.some((user) => user === null)) {
    throw new Error('La respuesta de usuarios no es válida')
  }

  return users as ManagedUser[]
}

export async function getUser(userId: string): Promise<ManagedUser> {
  const { data } = await apiClient.get<unknown>(`/usuarios/${userId}`)
  const user = toManagedUser(data)
  if (!user) {
    throw new Error('La respuesta del usuario no es válida')
  }
  return user
}

export async function createUser(payload: CreateUserPayload): Promise<ManagedUser> {
  const { data } = await apiClient.post<unknown>('/usuarios', payload)
  const user = toManagedUser(data)
  if (!user) {
    throw new Error('La respuesta del usuario no es válida')
  }
  return user
}

export async function deleteUser(userId: string): Promise<void> {
  await apiClient.delete(`/usuarios/${userId}`)
}
