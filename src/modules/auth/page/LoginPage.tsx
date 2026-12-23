import { Navigate } from 'react-router-dom'
import fondoLogin from '@/assets/FondoLogin.png'
import { LoginCard } from '../components/LoginCard'
import { homePathForRole } from '../roleAccess'
import { useAuthSession } from '../useAuthSession'

export function LoginPage() {
  const { session } = useAuthSession()

  if (session) {
    return <Navigate to={homePathForRole(session.usuario.rol)} replace />
  }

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
