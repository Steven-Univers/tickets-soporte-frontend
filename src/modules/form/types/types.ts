import type { TicketProblemaTipo } from '@/shared'

export type { TicketProblemaTipo }
export { TICKET_PROBLEMA_TIPOS } from '@/shared'

export type TicketFormValues = {
  nombre: string
  correo: string
  tipo: TicketProblemaTipo | ''
  descripcion: string
  accesosRustDesk: string
  codigoErrorSia: string
  capturas: File[]
}

export type TicketFormPayload = {
  nombre: string
  correo: string
  tipo: TicketProblemaTipo
  descripcion: string
  fecha: string
  accesosRustDesk?: string
  codigoErrorSia?: string
  /** No viaja en el JSON; si hay archivos se envían en multipart como `capturas`. */
  capturas: File[]
}
