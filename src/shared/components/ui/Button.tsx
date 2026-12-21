import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost'
}

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  const base =
    'inline-flex h-12 items-center justify-center rounded-xl px-5 text-[15px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-55'

  const variants = {
    primary:
      'w-full bg-amber-500 text-white shadow-sm hover:bg-amber-600 active:translate-y-px',
    ghost:
      'border border-stone-200 bg-white text-stone-800 hover:bg-amber-50',
  }

  return (
    <button
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
