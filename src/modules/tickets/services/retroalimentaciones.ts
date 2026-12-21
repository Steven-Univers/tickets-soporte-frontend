import { apiClient, publicApiClient } from '@/shared'
import { TICKET_ESTADOS } from '../types/types'
import type {
  BitacoraEstatus,
  ClienteRetro,
  EncuestaEnviada,
  EncuestaPublica,
  EncuestaRespuesta,
  TicketStatus,
} from '../types/types'
import { sanitizeEncuestaToken } from '../utils/sanitize'

function isTicketStatus(value: unknown): value is TicketStatus {
  return TICKET_ESTADOS.includes(value as TicketStatus)
}

function mapBitacoraEstatus(value: unknown): BitacoraEstatus | null {
  if (isTicketStatus(value)) return value
  if (value === 'En progreso') return 'Pendiente'
  if (value === 'Cerrado') return 'Resuelto'
  return null
}

function optionalText(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.trim()
}

function isRating(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5
}

function asBoolean(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value
  if (value === 1 || value === '1') return true
  if (value === 0 || value === '0') return false
  return null
}

function formatFecha(value: string): string {
  const iso = value.slice(0, 10)
  const [year, month, day] = iso.split('-')
  if (!year || !month || !day) return value
  return `${day}/${month}/${year}`
}

function toClienteRetro(value: unknown): ClienteRetro | null {
  if (typeof value !== 'object' || value === null) return null
  const retro = value as Record<string, unknown>
  const estatus = mapBitacoraEstatus(retro.estatus)
  const fechaRaw =
    typeof retro.respondidoEn === 'string'
      ? retro.respondidoEn
      : typeof retro.fecha === 'string'
        ? retro.fecha
        : null
  const comentarioEncuesta =
    optionalText(retro.comentarioTecnico) || optionalText(retro.comentarioEncuesta)
  const problemaSolucionado = asBoolean(retro.problemaSolucionado)

  if (
    typeof retro.ticketId !== 'number' ||
    !fechaRaw ||
    typeof retro.tecnico !== 'string' ||
    !isRating(retro.calificacionAtencion) ||
    !isRating(retro.calificacionSolucion) ||
    problemaSolucionado === null ||
    typeof retro.descripcionSolucion !== 'string' ||
    !estatus
  ) {
    return null
  }

  return {
    ticketId: String(retro.ticketId),
    nombreTicket: optionalText(retro.nombreTicket),
    fecha: formatFecha(fechaRaw),
    actualizadoEn: fechaRaw,
    tecnico: retro.tecnico,
    calificacionAtencion: retro.calificacionAtencion,
    calificacionSolucion: retro.calificacionSolucion,
    problemaSolucionado,
    comentarioCliente: optionalText(retro.comentarioCliente),
    comentarioEncuesta,
    estatus,
    descripcionSolucion: retro.descripcionSolucion,
  }
}

function readRespondido(encuesta: Record<string, unknown>): boolean | null {
  if (typeof encuesta.respondida === 'boolean') return encuesta.respondida
  if (typeof encuesta.respondido === 'boolean') return encuesta.respondido
  return null
}

function toEncuestaPublica(value: unknown): EncuestaPublica | null {
  if (typeof value !== 'object' || value === null) return null
  const encuesta = value as Record<string, unknown>
  const respondido = readRespondido(encuesta)
  if (
    typeof encuesta.tecnico !== 'string' ||
    typeof encuesta.comentarioTecnico !== 'string' ||
    typeof encuesta.nombreTicket !== 'string' ||
    respondido === null
  ) {
    return null
  }

  return {
    tecnico: encuesta.tecnico,
    comentarioTecnico: encuesta.comentarioTecnico,
    nombreTicket: encuesta.nombreTicket,
    respondido,
  }
}

function toEncuestaEnviada(value: unknown): EncuestaEnviada | null {
  if (typeof value !== 'object' || value === null) return null
  const enviada = value as Record<string, unknown>
  if (
    typeof enviada.encuestaCorreo !== 'string' ||
    typeof enviada.enviadoEn !== 'string' ||
    typeof enviada.comentarioTecnico !== 'string' ||
    typeof enviada.tecnico !== 'string'
  ) {
    return null
  }

  return {
    encuestaCorreo: enviada.encuestaCorreo,
    enviadoEn: enviada.enviadoEn,
    comentarioTecnico: enviada.comentarioTecnico,
    tecnico: enviada.tecnico,
  }
}

export async function sendTicketEncuesta(
  ticketId: string,
  comentarioTecnico: string,
): Promise<EncuestaEnviada> {
  const { data } = await apiClient.post<unknown>(
    `/tickets/${ticketId}/retroalimentaciones`,
    { comentarioTecnico },
  )
  const enviada = toEncuestaEnviada(data)
  if (!enviada) {
    throw new Error('La respuesta del envío de la encuesta no es válida')
  }
  return enviada
}

export async function listRetroalimentaciones(): Promise<ClienteRetro[]> {
  const { data } = await apiClient.get<unknown>('/retroalimentaciones')
  if (!Array.isArray(data)) {
    throw new Error('La respuesta de retroalimentaciones no es válida')
  }

  const retros = data.map(toClienteRetro)
  if (retros.some((retro) => retro === null)) {
    throw new Error('La respuesta de retroalimentaciones no es válida')
  }

  return retros as ClienteRetro[]
}

export async function getEncuestaPublica(token: string): Promise<EncuestaPublica> {
  const safeToken = sanitizeEncuestaToken(token)
  if (!safeToken) {
    throw new Error('El enlace de la encuesta no es válido')
  }

  const { data } = await publicApiClient.get<unknown>(
    `/retroalimentaciones/${encodeURIComponent(safeToken)}`,
  )
  const encuesta = toEncuestaPublica(data)
  if (!encuesta) {
    throw new Error('La respuesta de la encuesta no es válida')
  }
  return encuesta
}

export async function submitEncuestaPublica(
  token: string,
  respuesta: EncuestaRespuesta,
): Promise<void> {
  const safeToken = sanitizeEncuestaToken(token)
  if (!safeToken) {
    throw new Error('El enlace de la encuesta no es válido')
  }

  await publicApiClient.post(
    `/retroalimentaciones/${encodeURIComponent(safeToken)}`,
    respuesta,
  )
}
