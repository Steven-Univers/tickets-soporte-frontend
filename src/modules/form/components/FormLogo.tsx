import logo from '@/assets/Woox-Logo.png'

type FormLogoProps = {
  className?: string
}

export function FormLogo({ className = '' }: FormLogoProps) {
  return (
    <img
      src={logo}
      alt="Woox"
      className={`${className} h-30 w-auto max-w-full object-contain sm:h-36`}
    />
  )
}
