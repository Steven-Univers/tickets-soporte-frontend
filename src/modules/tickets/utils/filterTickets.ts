import {
  GESTION_ESTADOS,
  type GestionTicketRow,
  type ManagedTicket,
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
    calificacionAtencion: number
    calificacionSolucion: number
    problemaSolucionado: boolean
    comentarioCliente: string
  }>
  searchText: string
}

export type RetroFilterRow = {
  ticketId: string
  fecha: string
  nombre: string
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
      return true
    }),
    columnOptions,
  }
}

export function filterRetroRows(input: RetroFilterInput): RetroFilterRow[] {
  const query = input.searchText.trim().toLocaleLowerCase('es-MX')

  return input.retros.flatMap((retro) => {
    const ticket = input.tickets.find((item) => item.id === retro.ticketId)
    const nombre = ticket?.nombre || retro.nombreTicket
    if (!nombre) return []

    const row: RetroFilterRow = {
      ticketId: retro.ticketId,
      fecha: retro.fecha,
      nombre,
      tecnico: retro.tecnico,
      calificacionAtencion: retro.calificacionAtencion,
      calificacionSolucion: retro.calificacionSolucion,
      problemaSolucionado: retro.problemaSolucionado,
      comentarioCliente: retro.comentarioCliente,
    }

    if (!query) return [row]

    const haystack = [row.fecha, row.nombre, row.tecnico]
      .join(' ')
      .toLocaleLowerCase('es-MX')
    return haystack.includes(query) ? [row] : []
  })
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
