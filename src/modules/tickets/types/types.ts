export type TicketStatus = 'Abierto' | 'En progreso' | 'Cerrado'

export type TicketPriority = 'Alta' | 'Media' | 'Baja'

export type ManagedTicket = {
  id: string
  numero: string
  solicitante: string
  correo: string
  telefono: string
  fecha: string
  prioridad: TicketPriority
  area: string
  descripcion: string
  asignado: string
  estado: TicketStatus
}

export type TicketSearchColumn =
  | 'all'
  | 'numero'
  | 'solicitante'
  | 'correo'
  | 'descripcion'
  | 'area'
  | 'asignado'

export type TicketColumnFilters = {
  estado: string
  prioridad: string
  area: string
  asignado: string
}
