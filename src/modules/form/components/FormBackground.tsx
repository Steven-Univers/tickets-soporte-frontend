import type { ReactNode } from 'react'
import fondoLogin from '@/assets/FondoLogin.png'

type FormBackgroundProps = {
  children: ReactNode
}

/**
 * Fondo full-bleed del módulo form.
 * La imagen cubre toda la vista y se adapta a cualquier tamaño de pantalla.
 */
export function FormBackground({ children }: FormBackgroundProps) {
  return (
    <div
      className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden bg-[#f5f5f5] px-4 py-6 sm:px-6 sm:py-10 md:px-8"
      style={{
        backgroundImage: `url(${fondoLogin})`,
        backgroundSize: 'cover',
        backgroundPosition: 'right top',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="relative z-10 w-full max-w-130">{children}</div>
    </div>
  )
}
