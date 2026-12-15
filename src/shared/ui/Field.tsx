import type { ReactNode } from 'react'

type FieldProps = {
  label?: string
  optional?: boolean
  required?: boolean
  error?: string
  trailing?: ReactNode
  labelClassName?: string
  children: ReactNode
}

export function Field({
  label,
  optional = false,
  required = false,
  error,
  trailing,
  labelClassName = '',
  children,
}: FieldProps) {
  const showHeader = Boolean(label || trailing)

  return (
    <label className="flex w-full flex-col gap-2">
      {showHeader ? (
        <span className="flex items-baseline justify-between gap-3">
          {label ? (
            <span
              className={`text-lg font-semibold tracking-wide text-stone-700 ${labelClassName}`}
            >
              {label}
              {required ? (
                <span className="ml-0.5 font-bold text-red-500" aria-hidden="true">
                  *
                </span>
              ) : null}
              {optional ? (
                <span className="ml-1 text-xs font-normal tracking-normal text-stone-400">
                  (Opcional)
                </span>
              ) : null}
            </span>
          ) : (
            <span />
          )}
          {trailing}
        </span>
      ) : null}
      {children}
      {error ? (
        <span className="text-sm text-red-500" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  )
}
