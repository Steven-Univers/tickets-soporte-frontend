export type TicketNotificationKind = 'nuevo-abierto' | 'cambio-estatus'

export type TicketNotification = {
  id: string
  ticketId: string
  kind: TicketNotificationKind
  title: string
  createdAt: string
  read: boolean
  href: string
}

export function formatNotificationTime(iso: string, nowMs = Date.now()) {
  const then = Date.parse(iso)
  if (Number.isNaN(then)) return 'Hace un momento'

  const delta = Math.max(0, nowMs - then)
  const minutes = Math.floor(delta / 60_000)
  if (minutes < 1) return 'Hace un momento'
  if (minutes < 60) return `Hace ${minutes} min`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `Hace ${hours} h`

  const days = Math.floor(hours / 24)
  return `Hace ${days} d`
}
