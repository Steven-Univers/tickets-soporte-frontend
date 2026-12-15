import type { TicketStatus } from '../types/types'

const styles: Record<TicketStatus, string> = {
  Abierto: 'bg-emerald-50 border-emerald-300 text-emerald-700',
  'En progreso': 'bg-amber-50 border-amber-300 text-amber-700',
  Cerrado: 'bg-rose-50 border-rose-300 text-rose-700',
}

const dots: Record<TicketStatus, string> = {
  Abierto: 'bg-emerald-500',
  'En progreso': 'bg-amber-500',
  Cerrado: 'bg-rose-500',
}

type StatusBadgeProps = {
  status: TicketStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${dots[status]}`} />
      {status}
    </span>
  )
}
