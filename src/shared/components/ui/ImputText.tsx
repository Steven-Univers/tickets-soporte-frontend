import type { InputHTMLAttributes } from 'react'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: boolean
}

const focusClasses =
  'focus:border-2 focus:border-amber-500 focus:ring-0'

export function TextField({
  className = '',
  error = false,
  disabled = false,
  ...props
}: TextFieldProps) {
  const stateClasses = disabled
    ? 'cursor-not-allowed border-stone-200 bg-stone-100 text-stone-500'
    : error
      ? 'border-red-400 bg-white text-stone-900 focus:border-3 focus:border-red-500'
      : `border-stone-200 bg-white text-stone-900 ${focusClasses}`

  return (
    <input
      {...props}
      disabled={disabled}
      aria-invalid={error || undefined}
      className={`h-12 w-full rounded-xl border px-5 text-[15px] outline-none transition placeholder:text-stone-400 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-stone-100 disabled:text-stone-500 disabled:opacity-100 ${stateClasses} ${className}`}
    />
  )
}
