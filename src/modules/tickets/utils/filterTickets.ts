import {
  GESTION_ESTADOS,
  type GestionTicketRow,
  type ManagedTicket,
  type RetroColumnFilters,
  type RetroSearchColumn,
  type TicketBitacora,
  type TicketColumnFilters,
  type TicketSearchColumn,
} from '../types/types'
import { estadoGestion } from './estadoGestion'

export type TicketFilterInput = {
  tickets: ManagedTicket[]
  bitacoras: Record<string, TicketBitacora>
  searchText: string
  searchColumn: TicketSearchColumn
  filters: TicketColumnFilters
}

export type TicketColumnOptions = {
  fecha: string[]
  tipo: string[]
  estado: string[]
}

export type TicketFilterResult = {
  rows: GestionTicketRow[]
  columnOptions: TicketColumnOptions
}

export type RetroFilterInput = {
  tickets: ManagedTicket[]
  retros: Array<{
    ticketId: string
    fecha: string
    nombreTicket: string
    tecnico: string
    estatus: string
    calificacionAtencion: number
    calificacionSolucion: number
    problemaSolucionado: boolean
    comentarioCliente: string
  }>
  searchText: string
  searchColumn: RetroSearchColumn
  filters: RetroColumnFilters
}

export type RetroColumnOptions = {
  fecha: string[]
  tecnico: string[]
}

export type RetroFilterResult = {
  rows: RetroFilterRow[]
  columnOptions: RetroColumnOptions
}

export type RetroFilterRow = {
  ticketId: string
  fecha: string
  nombre: string
  correo: string
  tecnico: string
  calificacionAtencion: number
  calificacionSolucion: number
  problemaSolucionado: boolean
  comentarioCliente: string
}

function matchesSearch(ticket: GestionTicketRow, column: TicketSearchColumn, text: string) {
  const query = text.trim().toLocaleLowerCase('es-MX')
  if (!query) return true

  const value =
    column === 'all'
      ? [
          ticket.nombre,
          ticket.tipo,
          ticket.descripcion,
          ticket.fecha,
          ticket.estado,
          ticket.tecnicoAsignado ?? '',
        ].join(' ')
      : ticket.nombre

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

export function filterGestionTickets(input: TicketFilterInput): TicketFilterResult {
  const rows = input.tickets.map((ticket) => ({
    ...ticket,
    estado: estadoGestion(ticket, input.bitacoras[ticket.id]),
  }))

  const columnOptions: TicketColumnOptions = {
    fecha: [...new Set(rows.map((ticket) => ticket.fecha))],
    tipo: [...new Set(rows.map((ticket) => ticket.tipo))],
    estado: GESTION_ESTADOS.filter((estado) =>
      rows.some((ticket) => ticket.estado === estado),
    ),
  }

  return {
    rows: rows.filter((ticket) => {
      if (!matchesSearch(ticket, input.searchColumn, input.searchText)) return false
      if (!matchesSelection(ticket.fecha, input.filters.fecha)) return false
      if (!matchesSelection(ticket.tipo, input.filters.tipo)) return false
      if (!matchesSelection(ticket.estado, input.filters.estado)) return false
      if (
        !matchesDateRange(
          ticket.fecha,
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

export function filterRetroRows(input: RetroFilterInput): RetroFilterResult {
  const rows = input.retros.flatMap((retro) => {
    const ticket = input.tickets.find((item) => item.id === retro.ticketId)
    const nombre = ticket?.nombre || retro.nombreTicket
    if (!nombre) return []

    return [
      {
        ticketId: retro.ticketId,
        fecha: retro.fecha,
        nombre,
        correo: ticket?.correo?.trim() ?? '',
        tecnico: retro.tecnico,
        calificacionAtencion: retro.calificacionAtencion,
        calificacionSolucion: retro.calificacionSolucion,
        problemaSolucionado: retro.problemaSolucionado,
        comentarioCliente: retro.comentarioCliente,
      },
    ]
  })

  const columnOptions: RetroColumnOptions = {
    fecha: [...new Set(rows.map((row) => row.fecha))],
    tecnico: uniqueSorted(rows.map((row) => row.tecnico)),
  }

  return {
    rows: rows
      .filter((row) => {
        const query = input.searchText.trim().toLocaleLowerCase('es-MX')
        if (query) {
          const haystack =
            input.searchColumn === 'nombre'
              ? row.nombre
              : input.searchColumn === 'tecnico'
                ? row.tecnico
                : [row.nombre, row.tecnico].join(' ')
          if (!haystack.toLocaleLowerCase('es-MX').includes(query)) return false
        }
        if (!matchesSelection(row.tecnico, input.filters.tecnico)) return false
        if (!matchesSelection(row.fecha, input.filters.fecha)) return false
        if (
          !matchesDateRange(
            row.fecha,
            input.filters.fechaDesde,
            input.filters.fechaHasta,
          )
        ) {
          return false
        }
        return true
      })
      .map((row) => ({
        ticketId: row.ticketId,
        fecha: row.fecha,
        nombre: row.nombre,
        correo: row.correo,
        tecnico: row.tecnico,
        calificacionAtencion: row.calificacionAtencion,
        calificacionSolucion: row.calificacionSolucion,
        problemaSolucionado: row.problemaSolucionado,
        comentarioCliente: row.comentarioCliente,
      })),
    columnOptions,
  }
}

export function ticketListKey(
  tickets: Array<{ id: string; estado: string; tipo: string }>,
) {
  let hash = tickets.length
  for (const ticket of tickets) {
    hash = Math.imul(hash, 31) + ticket.id.length + ticket.estado.length + ticket.tipo.length
    hash ^= ticket.id.charCodeAt(0) + ticket.estado.charCodeAt(0)
  }
  return String(hash)
}

export function bitacoraListKey(
  bitacoras: Record<string, { id: number; estatus: string }>,
) {
  let hash = 0
  for (const bitacora of Object.values(bitacoras)) {
    hash = Math.imul(hash, 33) + bitacora.id + bitacora.estatus.charCodeAt(0)
  }
  return String(hash)
}
