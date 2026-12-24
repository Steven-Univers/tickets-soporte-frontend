import { useEffect, useId, useRef, useState } from 'react'
import { Bell } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  formatNotificationTime,
  type TicketNotification,
} from '@/modules/tickets'

type NotificationsBellProps = {
  notifications: TicketNotification[]
  unreadCount: number
  nowMs: number
  loading?: boolean
  onOpenTicket: (notification: TicketNotification) => void
}

export function NotificationsBell({
  notifications,
  unreadCount,
  nowMs,
  loading = false,
  onOpenTicket,
}: NotificationsBellProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return

    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label="Ver notificaciones"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="relative rounded-full p-1 text-gray-600 hover:bg-gray-100 hover:text-gray-950"
      >
        <Bell className="h-6 w-6" strokeWidth={2} />
        {unreadCount > 0 ? (
          <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label="Notificaciones"
          className="absolute top-[calc(100%+10px)] right-0 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_12px_32px_rgba(28,25,23,0.14)]"
        >
          <div className="px-5 pt-4 pb-2">
            <h2 className="text-base font-semibold text-gray-800">Notificaciones</h2>
          </div>

          <div className="notifications-scroll max-h-72 overflow-y-auto px-2 pb-2">
            {loading && notifications.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-gray-400">
                Cargando notificaciones...
              </p>
            ) : notifications.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-gray-400">
                No hay notificaciones
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {notifications.map((notification) => (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenTicket(notification)
                        setOpen(false)
                        void navigate(notification.href)
                      }}
                      className={`flex w-full flex-col items-start rounded-xl border border-transparent px-3 py-3 text-left hover:border-amber-500 ${
                        notification.read
                          ? 'bg-white hover:bg-gray-50'
                          : 'bg-amber-50 hover:bg-amber-100'
                      }`}
                    >
                      <span
                        className={`text-[15px] leading-5 ${
                          notification.read
                            ? 'font-normal text-gray-600'
                            : 'font-bold text-gray-800'
                        }`}
                      >
                        {notification.title}
                      </span>
                      <span className="mt-1 text-sm text-gray-400">
                        {formatNotificationTime(notification.createdAt, nowMs)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
