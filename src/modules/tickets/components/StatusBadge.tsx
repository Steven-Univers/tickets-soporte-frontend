import { CircleCheck, CircleDot, CircleOff, Clock3 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { GestionEstado } from '../types/types'
import { GESTION_ESTADO_TONE } from '../utils/gestionEstadoTone'

const ICONS: Record<GestionEstado, LucideIcon> = {
  Abierto: CircleDot,
  Pendiente: Clock3,
  Resuelto: CircleCheck,
  Cancelado: CircleOff,
}

type StatusBadgeProps = {
  status: GestionEstado
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const tone = GESTION_ESTADO_TONE[status]
  const Icon = ICONS[status]

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide ${tone.badge}`}
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${tone.icon}`} aria-hidden="true" />
      {status}
    </span>
  )
}
