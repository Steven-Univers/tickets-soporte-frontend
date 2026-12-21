import type {
  BitacoraEstatus,
  GestionEstado,
  ManagedTicket,
  TicketBitacora,
  TicketStatus,
} from '../types/types'

export function estadoGestion(
  ticket: ManagedTicket,
  bitacora?: TicketBitacora,
): GestionEstado {
  return bitacora?.estatus ?? ticket.estado
}

export function bitacoraEstatusFromTicket(estado: TicketStatus): BitacoraEstatus {
  return estado
}
