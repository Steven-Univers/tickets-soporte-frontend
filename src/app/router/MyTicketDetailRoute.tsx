import { useAuthSession } from '@/modules/auth'
import { TicketDetailPage } from '@/modules/tickets/page/TicketDetailPage'

export function MyTicketDetailRoute() {
  const { session } = useAuthSession()

  return (
    <TicketDetailPage
      ownTickets
      showUsuarioMeta={session?.usuario.rol === 'usuario'}
    />
  )
}
