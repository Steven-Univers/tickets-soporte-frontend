import fondoLogin from '@/assets/FondoLogin.png'
import { LoginCard } from '../components/LoginCard'

export function LoginPage() {
  return (
    <div
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-white px-4 py-8"
      style={{
        backgroundImage: `url(${fondoLogin})`,
        backgroundSize: 'cover',
        backgroundPosition: 'right top',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <LoginCard />
    </div>
  )
}
