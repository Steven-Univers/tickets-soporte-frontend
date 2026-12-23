import type {
  ManagedUser,
  UserColumnFilters,
  UserSearchColumn,
} from '../types/types'
import { displayRole } from './display'

export type UserColumnOptions = {
  estatus: string[]
  rol: string[]
  fecha: string[]
}

export type UserFilterResult = {
  rows: ManagedUser[]
  columnOptions: UserColumnOptions
}

function matchesSearch(user: ManagedUser, column: UserSearchColumn, text: string) {
  const query = text.trim().toLocaleLowerCase('es-MX')
  if (!query) return true

  const rol = displayRole(user.rol)
  const value =
    column === 'nombre'
      ? user.nombre
      : column === 'rol'
        ? `${rol} ${user.rol}`
        : column === 'fecha'
          ? user.fechaCreacion
          : column === 'correo'
            ? user.correo
            : [user.estatus, user.nombre, user.correo, rol, user.fechaCreacion].join(' ')

  return value.toLocaleLowerCase('es-MX').includes(query)
}

function matchesSelection(value: string, selected: string[]) {
  return selected.length === 0 || selected.includes(value)
}

function displayDateKey(value: string): number | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value)
  if (!match) return null
  return Number(`${match[3]}${match[2]}${match[1]}`)
}

function isoDateKey(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  return Number(`${match[1]}${match[2]}${match[3]}`)
}

function matchesDateRange(fecha: string, desde: string, hasta: string) {
  if (!desde && !hasta) return true
  const value = displayDateKey(fecha)
  if (value === null) return false

  const start = desde ? isoDateKey(desde) : null
  const end = hasta ? isoDateKey(hasta) : null
  if (desde && start === null) return false
  if (hasta && end === null) return false
  if (start !== null && value < start) return false
  if (end !== null && value > end) return false
  return true
}

function uniqueSorted(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((left, right) =>
    left.localeCompare(right, 'es-MX'),
  )
}

export function filterUsers(input: {
  users: ManagedUser[]
  searchText: string
  searchColumn: UserSearchColumn
  filters: UserColumnFilters
}): UserFilterResult {
  const columnOptions: UserColumnOptions = {
    estatus: uniqueSorted(input.users.map((user) => user.estatus)),
    rol: uniqueSorted(input.users.map((user) => displayRole(user.rol))),
    fecha: uniqueSorted(input.users.map((user) => user.fechaCreacion)),
  }

  return {
    rows: input.users.filter((user) => {
      if (!matchesSearch(user, input.searchColumn, input.searchText)) return false
      if (!matchesSelection(user.estatus, input.filters.estatus)) return false
      if (!matchesSelection(displayRole(user.rol), input.filters.rol)) return false
      if (!matchesSelection(user.fechaCreacion, input.filters.fecha)) return false
      if (
        !matchesDateRange(
          user.fechaCreacion,
          input.filters.fechaDesde,
          input.filters.fechaHasta,
        )
      ) {
        return false
      }
      return true
    }),
    columnOptions,
  }
}
