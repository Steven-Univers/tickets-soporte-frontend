import type { ComponentType, MouseEvent, ReactNode } from 'react'
import { BookBookmark, Eye } from 'lucide-react'
import { ActionTooltip } from './ActionTooltip'

/** Icono y color de cada acción de fila. Una acción nueva se agrega aquí. */
export type RowActionIntent = 'view' | 'bitacora'

type LucideIcon = ComponentType<{ className?: string }>

const INTENT_STYLES: Record<RowActionIntent, { icon: LucideIcon; className: string }> = {
  view: {
    icon: Eye,
    className:
      'border-gray-300 text-gray-600 hover:border-amber-500 hover:bg-amber-50 hover:text-amber-700',
  },
  bitacora: {
    icon: BookBookmark,
    className:
      'border-gray-300 text-gray-600 hover:border-amber-500 hover:bg-amber-50 hover:text-amber-700',
  },
}

const BUTTON_BASE =
  'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border transition-colors disabled:cursor-not-allowed disabled:opacity-50'

type RowActionButtonProps = {
  intent: RowActionIntent
  label: string
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
  disabled?: boolean
}

export function RowActionButton({
  intent,
  label,
  onClick,
  disabled = false,
}: RowActionButtonProps) {
  const { icon: Icon, className } = INTENT_STYLES[intent]

  return (
    <ActionTooltip label={label}>
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        className={`${BUTTON_BASE} ${className}`}
      >
        <Icon className="h-4 w-4" />
      </button>
    </ActionTooltip>
  )
}

export function RowActions({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-2">{children}</div>
}
