import { Suspense } from 'react'
import { Outlet, useLocation, useMatches, useParams } from 'react-router-dom'
import { useAuthSession } from '@/modules/auth'
import {
  useEnsureTicketsData,
  useManagedMyTicket,
  useManagedTicket,
} from '@/modules/tickets'
import { Skeleton } from '@/shared'
import { AppHeader, Sidebar } from '@/widgets'
import { shellTitle } from './shellTitle'

function cameFromBitacoraReview(state: unknown) {
  return (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    state.from === 'revisar'
  )
}

export function AppShell() {
  const matches = useMatches()
  const location = useLocation()
  const { ticketId } = useParams()
  const { session } = useAuthSession()
  const ownTicketsView = location.pathname.startsWith('/mis-tickets')
  useEnsureTicketsData({
    tickets: Boolean(ticketId) && !ownTicketsView,
  })
  const staffTicket = useManagedTicket(ticketId, Boolean(ticketId) && !ownTicketsView)
  const ownTicket = useManagedMyTicket(ownTicketsView ? ticketId : undefined)
  const ticket = ownTicketsView ? ownTicket : staffTicket

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white">
      <Sidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader
          title={shellTitle(matches, ticket?.nombre, {
            editingBitacora: cameFromBitacoraReview(location.state),
          })}
          userName={session?.usuario.nombreCompleto}
        />
        <Suspense
          fallback={
            <div className="flex min-h-0 flex-1 flex-col gap-3 px-6 py-5" aria-busy="true">
              <Skeleton className="h-11 w-full max-w-xl rounded-full" />
              <Skeleton className="min-h-0 flex-1 rounded-2xl" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </div>
    </div>
  )
}
