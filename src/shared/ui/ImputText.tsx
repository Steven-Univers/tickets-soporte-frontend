import type { InputHTMLAttributes } from 'react'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: boolean
}

const focusClasses =
  'focus:border-2 focus:border-amber-500 focus:ring-0'

export function TextField({
  className = '',
  error = false,
  ...props
}: TextFieldProps) {
  return (
    <input
      className={`h-12 w-full rounded-xl border bg-white px-5 text-[15px] text-stone-900 outline-none transition placeholder:text-stone-400 ${
        error
          ? 'border-red-400 focus:border-red-500'
          : `border-stone-200 ${focusClasses}`
      } ${className}`}
      aria-invalid={error || undefined}
      {...props}
    />
  )
}
