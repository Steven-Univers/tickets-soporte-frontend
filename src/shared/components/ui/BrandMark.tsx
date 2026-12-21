import logo from '@/assets/Woox-Logo.png'

type BrandMarkProps = {
  className?: string
}

export function BrandMark({ className = '' }: BrandMarkProps) {
  return (
    <img
      src={logo}
      alt="WooX"
      className={`h-10 w-auto object-contain ${className}`}
    />
  )
}
