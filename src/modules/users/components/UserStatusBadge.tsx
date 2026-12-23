import { CircleCheck, CircleOff } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { UserStatus } from '../types/types'

const TONE: Record<
  UserStatus,
  { badge: string; icon: string; Icon: LucideIcon }
> = {
  Activo: {
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: 'text-emerald-600',
    Icon: CircleCheck,
  },
  Inactivo: {
    badge: 'border-rose-200 bg-rose-50 text-rose-800',
    icon: 'text-rose-600',
    Icon: CircleOff,
  },
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const tone = TONE[status]
  const Icon = tone.Icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide ${tone.badge}`}
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${tone.icon}`} aria-hidden="true" />
      {status}
    </span>
  )
}
