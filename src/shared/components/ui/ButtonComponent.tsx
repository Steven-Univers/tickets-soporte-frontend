import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'success'
  | 'warning'
  | 'outline'

type ButtonComponentProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label?: string
  children?: ReactNode
  variant?: ButtonVariant
  isLoading?: boolean
  loadingText?: string
}

const BASE =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md px-6 py-2.5 text-base font-medium transition-all duration-200 focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none'

const MOTION =
  'hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-sm'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-amber-500 text-white hover:bg-amber-600 focus-visible:ring-amber-400',
  secondary: 'bg-neutral-500 text-white hover:bg-neutral-600 focus-visible:ring-neutral-400',
  danger: 'bg-red-500 text-white hover:bg-red-600 focus-visible:ring-red-400',
  success: 'bg-green-500 text-white hover:bg-green-600 focus-visible:ring-green-400',
  warning: 'bg-yellow-500 text-white hover:bg-yellow-600 focus-visible:ring-yellow-400',
  outline:
    'border-2 border-gray-200 bg-white text-gray-700 hover:border-amber-500 hover:bg-amber-50 focus-visible:ring-amber-300',
}

export function ButtonComponent({
  label,
  children,
  onClick,
  variant = 'primary',
  type = 'button',
  disabled = false,
  isLoading = false,
  loadingText = 'Cargando...',
  className = '',
  ...props
}: ButtonComponentProps) {
  const outline = variant === 'outline'

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${BASE} ${outline ? '' : MOTION} ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          <span>{loadingText}</span>
        </>
      ) : (
        children || label
      )}
    </button>
  )
}
