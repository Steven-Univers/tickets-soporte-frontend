import { useState, type ReactNode } from 'react'

export function ActionTooltip({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  const [tooltip, setTooltip] = useState<{ top: number; left: number } | null>(null)

  const show = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect()
    setTooltip({ top: rect.top, left: rect.left + rect.width / 2 })
  }

  return (
    <span
      className="inline-flex"
      onMouseEnter={(event) => show(event.currentTarget)}
      onMouseLeave={() => setTooltip(null)}
      onFocusCapture={(event) => show(event.currentTarget)}
      onBlurCapture={() => setTooltip(null)}
    >
      {children}
      {tooltip ? (
        <span
          role="tooltip"
          style={{ top: tooltip.top, left: tooltip.left }}
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-[calc(100%+8px)] rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white shadow-md"
        >
          {label}
        </span>
      ) : null}
    </span>
  )
}
