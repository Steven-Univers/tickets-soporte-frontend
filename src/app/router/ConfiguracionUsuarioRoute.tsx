import { useNavigate } from 'react-router-dom'
import { useAuthSession } from '@/modules/auth'
import { UserSettingsPage } from '@/modules/users'

export function ConfiguracionUsuarioRoute() {
  const navigate = useNavigate()
  const { session, logout } = useAuthSession()

  return (
    <UserSettingsPage
      correo={session?.correo ?? ''}
      onLogout={() => {
        logout()
        void navigate('/login', { replace: true })
      }}
    />
  )
}
