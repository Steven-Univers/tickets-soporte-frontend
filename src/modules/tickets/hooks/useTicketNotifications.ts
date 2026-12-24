import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { queryClient } from '@/shared'
import { notificationQueryKeys } from '../queryKeys'
import {
  listNotifications,
  markNotificationRead,
} from '../services/notifications'
import type { TicketNotification } from '../utils/ticketNotifications'

const POLL_MS = 20_000
const EMPTY_NOTIFICATIONS: TicketNotification[] = []

export type NotificationAudience = 'staff' | 'usuario'

export function useTicketNotifications(
  audience: NotificationAudience | undefined,
  userId: number | undefined,
) {
  const enabled = Boolean(userId) && Boolean(audience)
  const notificationsQuery = useQuery({
    queryKey: notificationQueryKeys.list(userId ?? 0),
    queryFn: listNotifications,
    enabled,
    refetchInterval: enabled ? POLL_MS : false,
  })
  const markReadMutation = useMutation({
    mutationFn: (notification: TicketNotification) =>
      markNotificationRead(notification.id),
    onSuccess: (updated) => {
      if (!userId) return
      queryClient.setQueryData<TicketNotification[]>(
        notificationQueryKeys.list(userId),
        (current) =>
          (current ?? EMPTY_NOTIFICATIONS).map((item) =>
            item.id === updated.id ? updated : item,
          ),
      )
    },
  })
  const nowMs = useSyncExternalStore(
    subscribeClock,
    () => clockNow,
    () => clockNow,
  )

  useEffect(() => {
    startClock()
  }, [])

  const notifications = notificationsQuery.data ?? EMPTY_NOTIFICATIONS
  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  )

  const markRead = useCallback(
    (notification: TicketNotification) => {
      if (!userId || notification.read) return
      markReadMutation.mutate(notification)
    },
    [markReadMutation, userId],
  )

  return {
    notifications,
    unreadCount,
    nowMs,
    markRead,
    loading: notificationsQuery.isLoading,
  }
}

let clockNow = Date.now()
let clockTimer: number | undefined
const clockListeners = new Set<() => void>()

function subscribeClock(listener: () => void) {
  clockListeners.add(listener)
  return () => {
    clockListeners.delete(listener)
  }
}

function startClock() {
  if (clockTimer !== undefined) return
  clockTimer = window.setInterval(() => {
    clockNow = Date.now()
    clockListeners.forEach((listener) => listener())
  }, 30_000)
}
