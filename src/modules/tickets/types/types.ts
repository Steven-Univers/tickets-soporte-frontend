import type { TicketProblemaTipo } from '@/shared/constants/ticketProblemaTipos'
import { TICKET_PROBLEMA_TIPOS } from '@/shared/constants/ticketProblemaTipos'

export const TICKET_ESTADOS = [
  'Resuelto',
  'Pendiente',
  'Cancelado',
  'Abierto',
] as const

export type TicketStatus = (typeof TICKET_ESTADOS)[number]

export type GestionEstado = TicketStatus

export const GESTION_ESTADOS: GestionEstado[] = [...TICKET_ESTADOS]

export type BitacoraEstatus = TicketStatus

export const BITACORA_ESTATUS: BitacoraEstatus[] = [...TICKET_ESTADOS]

export type TicketBitacora = {
  id: number
  ticketId: string
  usuarioId: number
  tecnico: string
  estatus: BitacoraEstatus
  descripcionSolucion: string
  fecha: string
  adjuntos: TicketAdjunto[]
  /** Correo al que se envió la encuesta. Vacío si todavía no se envía. */
  encuestaCorreo?: string
  /** Comentario que el técnico dejó al enviar la encuesta. */
  comentarioEncuesta?: string
  encuestaEnviadaEn?: string
  encuestaRespondida?: boolean
  /** Solo viene en la última bitácora. Si es false, no se puede enviar ahora. */
  puedeEnviarEncuesta?: boolean
}

/** Respuesta del cliente a la encuesta, con la bitácora que se le mostró. */
export type ClienteRetro = {
  ticketId: string
  nombreTicket: string
  fecha: string
  actualizadoEn: string
  tecnico: string
  calificacionAtencion: number
  calificacionSolucion: number
  problemaSolucionado: boolean
  comentarioCliente: string
  comentarioEncuesta: string
  estatus: BitacoraEstatus
  descripcionSolucion: string
}

export type EncuestaPublica = {
  tecnico: string
  comentarioTecnico: string
  nombreTicket: string
  respondido: boolean
}

export type EncuestaRespuesta = {
  calificacionAtencion: number
  calificacionSolucion: number
  problemaSolucionado: boolean
  comentarioCliente?: string
}

export type EncuestaEnviada = {
  encuestaCorreo: string
  enviadoEn: string
  comentarioTecnico: string
  tecnico: string
}

export type TicketTipo = TicketProblemaTipo

export const TICKET_TIPOS = TICKET_PROBLEMA_TIPOS

export type TicketAdjunto = {
  id: number
  nombreOriginal: string
  mime: string
  tamanoBytes: number
  orden: number
}

export type GestionTicketRow = Omit<ManagedTicket, 'estado'> & {
  estado: GestionEstado
}

export type ManagedTicket = {
  id: string
  estado: TicketStatus
  fecha: string
  nombre: string
  tipo: TicketTipo
  descripcion: string
  correo: string
  accesosRustDesk?: string
  codigoErrorSia?: string
  tecnicoAsignado?: string
  adjuntos: TicketAdjunto[]
}

export type TicketSearchColumn = 'all' | 'nombre'

export type RetroSearchColumn = 'all' | 'nombre' | 'tecnico'

export type TicketFilterField = 'fecha' | 'tipo' | 'estado' | 'rangoFecha'

export type RetroFilterField = 'tecnico' | 'fecha' | 'rangoFecha'

export type TicketColumnFilters = {
  fecha: string[]
  tipo: string[]
  estado: string[]
  fechaDesde: string
  fechaHasta: string
}

export type RetroColumnFilters = {
  tecnico: string[]
  fecha: string[]
  fechaDesde: string
  fechaHasta: string
}
