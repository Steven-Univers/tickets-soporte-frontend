import { apiClient, TICKET_PROBLEMA_TIPOS } from '@/shared'
import { TICKET_ESTADOS } from '../types/types'
import type {
  BitacoraEstatus,
  ManagedTicket,
  TicketBitacora,
  TicketStatus,
  TicketTipo,
} from '../types/types'

type TicketAdjuntoResponse = {
  id: number
  nombreOriginal: string
  mime: string
  tamanoBytes: number
  orden: number
}

function isTicketTipo(value: unknown): value is TicketTipo {
  return TICKET_PROBLEMA_TIPOS.includes(value as TicketTipo)
}

function isTicketStatus(value: unknown): value is TicketStatus {
  return TICKET_ESTADOS.includes(value as TicketStatus)
}

function mapTicketEstado(value: unknown): TicketStatus | null {
  if (isTicketStatus(value)) return value
  if (value === 'En progreso') return 'Pendiente'
  if (value === 'Cerrado') return 'Resuelto'
  return null
}

function mapBitacoraEstatus(value: unknown): BitacoraEstatus | null {
  return mapTicketEstado(value)
}

function isAdjunto(value: unknown): value is TicketAdjuntoResponse {
  if (typeof value !== 'object' || value === null) return false
  const adjunto = value as Record<string, unknown>
  return (
    typeof adjunto.id === 'number' &&
    typeof adjunto.nombreOriginal === 'string' &&
    typeof adjunto.mime === 'string' &&
    typeof adjunto.tamanoBytes === 'number' &&
    typeof adjunto.orden === 'number'
  )
}

function toTicketBitacora(value: unknown): TicketBitacora | null {
  if (typeof value !== 'object' || value === null) return null
  const bitacora = value as Record<string, unknown>
  const estatus = mapBitacoraEstatus(bitacora.estatus)
  if (
    typeof bitacora.id !== 'number' ||
    typeof bitacora.ticketId !== 'number' ||
    typeof bitacora.usuarioId !== 'number' ||
    typeof bitacora.tecnico !== 'string' ||
    typeof bitacora.descripcionSolucion !== 'string' ||
    typeof bitacora.fecha !== 'string' ||
    !estatus ||
    !Array.isArray(bitacora.adjuntos) ||
    !bitacora.adjuntos.every(isAdjunto)
  ) {
    return null
  }

  return {
    id: bitacora.id,
    ticketId: String(bitacora.ticketId),
    usuarioId: bitacora.usuarioId,
    tecnico: bitacora.tecnico,
    estatus,
    descripcionSolucion: bitacora.descripcionSolucion,
    fecha: bitacora.fecha,
    adjuntos: bitacora.adjuntos,
    encuestaCorreo: optionalText(bitacora.encuestaCorreo),
    comentarioEncuesta:
      optionalText(bitacora.comentarioEncuesta) ??
      optionalText(bitacora.comentarioTecnico),
    encuestaEnviadaEn: optionalText(bitacora.encuestaEnviadaEn),
    encuestaRespondida:
      typeof bitacora.encuestaRespondida === 'boolean'
        ? bitacora.encuestaRespondida
        : undefined,
    puedeEnviarEncuesta:
      typeof bitacora.puedeEnviarEncuesta === 'boolean'
        ? bitacora.puedeEnviarEncuesta
        : undefined,
  }
}

function optionalText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed || undefined
}

function formatFecha(value: string): string {
  const iso = value.slice(0, 10)
  const [year, month, day] = iso.split('-')
  if (!year || !month || !day) return value
  return `${day}/${month}/${year}`
}

function toManagedTicket(value: unknown): ManagedTicket | null {
  if (typeof value !== 'object' || value === null) return null
  const ticket = value as Record<string, unknown>
  const estado = mapTicketEstado(ticket.estado)
  if (
    typeof ticket.id !== 'number' ||
    typeof ticket.nombre !== 'string' ||
    typeof ticket.correo !== 'string' ||
    typeof ticket.descripcion !== 'string' ||
    typeof ticket.fecha !== 'string' ||
    !isTicketTipo(ticket.tipo) ||
    !estado ||
    !Array.isArray(ticket.adjuntos) ||
    !ticket.adjuntos.every(isAdjunto)
  ) {
    return null
  }

  return {
    id: String(ticket.id),
    estado,
    fecha: formatFecha(ticket.fecha),
    nombre: ticket.nombre,
    tipo: ticket.tipo,
    descripcion: ticket.descripcion,
    correo: ticket.correo,
    accesosRustDesk: optionalText(ticket.accesosRustDesk),
    codigoErrorSia: optionalText(ticket.codigoErrorSia),
    tecnicoAsignado: optionalText(ticket.tecnicoAsignado),
    adjuntos: ticket.adjuntos,
  }
}

function parseTicketList(data: unknown): ManagedTicket[] {
  if (!Array.isArray(data)) {
    throw new Error('La respuesta de tickets no es válida')
  }

  const tickets = data.map(toManagedTicket)
  if (tickets.some((ticket) => ticket === null)) {
    throw new Error('La respuesta de tickets no es válida')
  }

  return tickets as ManagedTicket[]
}

export async function listTickets(): Promise<ManagedTicket[]> {
  const { data } = await apiClient.get<unknown>('/tickets')
  return parseTicketList(data)
}

export async function listMyTickets(): Promise<ManagedTicket[]> {
  const { data } = await apiClient.get<unknown>('/tickets/mios')
  return parseTicketList(data)
}

export async function getMyTicket(ticketId: string): Promise<ManagedTicket> {
  const { data } = await apiClient.get<unknown>(`/tickets/mios/${ticketId}`)
  const ticket = toManagedTicket(data)
  if (!ticket) {
    throw new Error('La respuesta de tickets no es válida')
  }
  return ticket
}

export async function getTicketAdjuntoBlob(
  ticketId: string,
  adjuntoId: number,
): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(
    `/tickets/${ticketId}/adjuntos/${adjuntoId}`,
    { responseType: 'blob' },
  )
  return data
}

export async function listBitacoras(ticketId: string): Promise<TicketBitacora[]> {
  const { data } = await apiClient.get<unknown>(`/tickets/${ticketId}/bitacoras`)
  if (!Array.isArray(data)) {
    throw new Error('La respuesta de bitácoras no es válida')
  }

  const bitacoras = data.map(toTicketBitacora)
  if (bitacoras.some((bitacora) => bitacora === null)) {
    throw new Error('La respuesta de bitácoras no es válida')
  }

  return bitacoras as TicketBitacora[]
}

export type CreateBitacoraPayload = {
  ticketId: string
  estatus: BitacoraEstatus
  descripcionSolucion: string
  capturas: File[]
}

export type CreatedBitacora = TicketBitacora & {
  ticketEstado: TicketStatus
}

export async function createBitacora(
  payload: CreateBitacoraPayload,
): Promise<CreatedBitacora> {
  const body = {
    estatus: payload.estatus,
    descripcionSolucion: payload.descripcionSolucion,
  }

  const { data } =
    payload.capturas.length === 0
      ? await apiClient.post<unknown>(
          `/tickets/${payload.ticketId}/bitacoras`,
          body,
        )
      : await apiClient.post<unknown>(
          `/tickets/${payload.ticketId}/bitacoras`,
          toBitacoraFormData(body, payload.capturas),
          { timeout: 60_000 },
        )

  const bitacora = toTicketBitacora(data)
  const ticketEstado =
    typeof data === 'object' && data !== null
      ? mapTicketEstado((data as Record<string, unknown>).ticketEstado)
      : null

  if (!bitacora || !ticketEstado) {
    throw new Error('La respuesta de la bitácora no es válida')
  }

  return {
    ...bitacora,
    ticketEstado: bitacora.estatus === 'Cancelado' ? 'Cancelado' : ticketEstado,
  }
}

function toBitacoraFormData(
  body: { estatus: BitacoraEstatus; descripcionSolucion: string },
  capturas: File[],
): FormData {
  const formData = new FormData()
  formData.append('estatus', body.estatus)
  formData.append('descripcionSolucion', body.descripcionSolucion)
  for (const file of capturas) {
    formData.append('capturas', file)
  }
  return formData
}

export async function getBitacoraAdjuntoBlob(
  ticketId: string,
  bitacoraId: number,
  adjuntoId: number,
): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(
    `/tickets/${ticketId}/bitacoras/${bitacoraId}/adjuntos/${adjuntoId}`,
    { responseType: 'blob' },
  )
  return data
}
