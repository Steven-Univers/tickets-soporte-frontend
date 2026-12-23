import { useAuthSession } from '@/modules/auth'
import { UserTicketFormPage } from '@/modules/form'

export function ReportarTicketUsuarioRoute() {
  const { session } = useAuthSession()

  return (
    <UserTicketFormPage
      nombre={session?.usuario.nombreCompleto ?? ''}
      correo={session?.usuario.correo ?? session?.correo ?? ''}
    />
  )
}
