import { useCallback, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { BackButton } from '@/shared'
import { BitacoraFormCard } from '../components/BitacoraFormCard'
import { DetailPageSkeleton } from '../components/DetailPageSkeleton'
import {
  useEnsureTicketsData,
  useManagedTicket,
  useTicketBitacora,
} from '../ticketsQueries'
import { confirmDiscardBitacora } from '../utils/submitAlerts'

function cameFromReview(state: unknown) {
  return (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    state.from === 'revisar'
  )
}

export function TicketBitacoraPage() {
  const { ticketId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const ticket = useManagedTicket(ticketId)
  const bitacora = useTicketBitacora(ticketId)
  const { loading } = useEnsureTicketsData({
    tickets: true,
    bitacoraTicketId: ticketId,
  })
  const fromReview = cameFromReview(location.state)
  const [dirty, setDirty] = useState(false)
  const onDirtyChange = useCallback((next: boolean) => {
    setDirty(next)
  }, [])

  const leave = () => {
    if (fromReview && ticketId) {
      void navigate(`/gestion/${ticketId}/bitacora/revisar`)
      return
    }
    if (ticketId) {
      void navigate(`/gestion/${ticketId}`)
      return
    }
    void navigate('/gestion')
  }

  const goBack = async () => {
    if (dirty) {
      const discard = await confirmDiscardBitacora()
      if (!discard) return
    }
    leave()
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <main className="min-h-0 min-w-0 flex-1 overflow-auto px-6 py-5">
        <BackButton
          onClick={() => {
            void goBack()
          }}
        />

        {loading && (!ticket || (fromReview && !bitacora)) ? (
          <DetailPageSkeleton />
        ) : !ticket ? (
          <p className="mt-10 text-center text-sm text-gray-500">
            No se encontró el ticket.
          </p>
        ) : fromReview && !bitacora ? (
          <p className="mt-10 text-center text-sm text-gray-500">
            Este ticket no tiene bitácora.
          </p>
        ) : (
          <div className="mt-6">
            <BitacoraFormCard
              ticket={ticket}
              mode={fromReview ? 'edit' : 'send'}
              onDirtyChange={onDirtyChange}
              onSaved={() => {
                void navigate('/gestion')
              }}
            />
          </div>
        )}
      </main>
    </div>
  )
}
