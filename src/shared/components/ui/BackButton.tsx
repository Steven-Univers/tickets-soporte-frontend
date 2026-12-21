import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { ButtonComponent } from './ButtonComponent'

type BackButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: ReactNode
}

export function BackButton({
  className = '',
  children = 'Atrás',
  type = 'button',
  ...props
}: BackButtonProps) {
  return (
    <ButtonComponent
      type={type}
      variant="outline"
      className={`rounded-full! px-3.5! py-1.5! text-sm! shadow-sm ${className}`}
      {...props}
    >
      <ChevronLeft className="h-4 w-4" />
      {children}
    </ButtonComponent>
  )
}
