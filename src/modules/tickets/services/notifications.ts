import { apiClient } from '@/shared'
import type { TicketNotification, TicketNotificationKind } from '../utils/ticketNotifications'

const KINDS: TicketNotificationKind[] = ['nuevo-abierto', 'cambio-estatus']

function isKind(value: unknown): value is TicketNotificationKind {
  return KINDS.includes(value as TicketNotificationKind)
}

function toNotification(value: unknown): TicketNotification | null {
  if (typeof value !== 'object' || value === null) return null
  const item = value as Record<string, unknown>
  if (
    typeof item.id !== 'string' ||
    typeof item.ticketId !== 'string' ||
    !isKind(item.kind) ||
    typeof item.title !== 'string' ||
    typeof item.createdAt !== 'string' ||
    typeof item.read !== 'boolean' ||
    typeof item.href !== 'string'
  ) {
    return null
  }

  return {
    id: item.id,
    ticketId: item.ticketId,
    kind: item.kind,
    title: item.title,
    createdAt: item.createdAt,
    read: item.read,
    href: item.href,
  }
}

export async function listNotifications(): Promise<TicketNotification[]> {
  const { data } = await apiClient.get<unknown>('/notificaciones')
  if (!Array.isArray(data)) {
    throw new Error('La respuesta de notificaciones no es válida')
  }

  const notifications = data.map(toNotification)
  if (notifications.some((item) => item === null)) {
    throw new Error('La respuesta de notificaciones no es válida')
  }

  return notifications as TicketNotification[]
}

export async function markNotificationRead(
  notificationId: string,
): Promise<TicketNotification> {
  const { data } = await apiClient.patch<unknown>(
    `/notificaciones/${notificationId}/leer`,
  )
  const notification = toNotification(data)
  if (!notification) {
    throw new Error('La respuesta de notificaciones no es válida')
  }
  return notification
}
