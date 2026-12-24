import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BackButton, ButtonComponent } from '@/shared'
import {
  DetailReadArea,
  DetailReadField,
} from '../components/DetailFields'
import { displayOrNa } from '../utils/displayOrNa'
import { EditTipoModal } from '../components/EditTipoModal'
import { DetailPageSkeleton } from '../components/DetailPageSkeleton'
import { TicketGallery } from '../components/TicketGallery'
import { StatusBadge } from '../components/StatusBadge'
import {
  updateTicketTipo,
  useEnsureTicketsData,
  useManagedTicket,
  useMyTicketDetail,
} from '../ticketsQueries'

type TicketDetailPageProps = {
  ownTickets?: boolean
  showUsuarioMeta?: boolean
}

export function TicketDetailPage({
  ownTickets = false,
  showUsuarioMeta = false,
}: TicketDetailPageProps) {
  const { ticketId } = useParams()
  const navigate = useNavigate()
  const staffTicket = useManagedTicket(ticketId, !ownTickets)
  const ownTicketQuery = useMyTicketDetail(ownTickets ? ticketId : undefined)
  const ticket = ownTickets ? ownTicketQuery.data : staffTicket
  const staffData = useEnsureTicketsData({ tickets: !ownTickets })
  const loading = ownTickets ? ownTicketQuery.isLoading : staffData.loading
  const error = ownTickets ? ownTicketQuery.isError : Boolean(staffData.error)
  const [editingTipo, setEditingTipo] = useState(false)
  const cardRef = useRef<HTMLElement>(null)
  const listPath = ownTickets ? '/mis-tickets' : '/gestion'

  const goBack = () => {
    void navigate(listPath)
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <main className="min-h-0 min-w-0 flex-1 overflow-auto px-6 py-5">
        {loading && !ticket ? (
          <>
            <BackButton onClick={goBack} />
            <DetailPageSkeleton />
          </>
        ) : !ticket ? (
          <>
            <BackButton onClick={goBack} />
            <p className="mt-10 text-center text-sm text-gray-500">
              {error ? 'No se pudo cargar el ticket.' : 'No se encontró el ticket.'}
            </p>
          </>
        ) : (
          <div className="relative">
            <BackButton onClick={goBack} className="lg:absolute" />

          <div className="mx-auto mt-4 grid w-full min-w-0 max-w-6xl items-start gap-6 lg:mt-0 lg:grid-cols-[minmax(0,1fr)_36rem_minmax(0,1fr)] lg:gap-8">
            <div className="hidden lg:block" aria-hidden="true" />

            <div className="order-1 flex max-w-full flex-wrap justify-end gap-x-8 gap-y-2 lg:order-0 lg:col-start-3 lg:row-start-1 lg:justify-start">
              <div className="min-w-0">
                <p className="text-base font-semibold text-neutral-900">Nombre</p>
                <p className="mt-1 max-w-52 truncate text-base text-neutral-500">
                  {ticket.nombre}
                </p>
              </div>
              <div>
                <p className="text-base font-semibold text-neutral-900">Fecha</p>
                <p className="mt-1 text-base text-neutral-500">{ticket.fecha}</p>
              </div>
              {showUsuarioMeta ? (
                <>
                  <div>
                    <p className="text-base font-semibold text-neutral-900">Estatus</p>
                    <div className="mt-1">
                      <StatusBadge status={ticket.estado} />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-neutral-900">
                      Técnico asignado
                    </p>
                    <p className="mt-1 max-w-52 truncate text-base text-neutral-500">
                      {displayOrNa(ticket.tecnicoAsignado)}
                    </p>
                  </div>
                </>
              ) : null}
            </div>

            <section
              ref={cardRef}
              className="order-3 mx-auto w-full min-w-0 max-w-xl rounded-2xl border border-gray-200 bg-white px-9 py-8 shadow-[0_10px_30px_rgba(28,25,23,0.08)] lg:order-0 lg:col-start-2 lg:row-start-1"
            >
              <TicketGallery
                key={ticket.id}
                ticketId={ticket.id}
                adjuntos={ticket.adjuntos}
              />

              <div className="mt-9">
                <DetailReadField label="Tipo de problema" value={ticket.tipo} />
              </div>

              <div className="mt-6">
                <DetailReadArea label="Descripción" value={ticket.descripcion} />
              </div>

              {ticket.tipo === 'SIA 1' ? (
                <>
                  <div className="mt-6">
                    <DetailReadArea
                      label="Accesos de RustDesk"
                      value={displayOrNa(ticket.accesosRustDesk)}
                    />
                  </div>
                  <div className="mt-6">
                    <DetailReadField
                      label="Código de error de SIA"
                      value={displayOrNa(ticket.codigoErrorSia)}
                    />
                  </div>
                </>
              ) : null}

              {ownTickets ? null : (
                <div className="mt-9 flex items-center justify-center gap-3">
                  <ButtonComponent variant="secondary" onClick={() => setEditingTipo(true)}>
                    Editar tipo
                  </ButtonComponent>
                  <ButtonComponent
                    onClick={() => {
                      void navigate(`/gestion/${ticket.id}/bitacora`)
                    }}
                  >
                    Abrir bitácora
                  </ButtonComponent>
                </div>
              )}
            </section>
          </div>
          </div>
        )}
      </main>

      {!ownTickets && ticket && editingTipo ? (
        <EditTipoModal
          value={ticket.tipo}
          anchorRef={cardRef}
          onClose={() => setEditingTipo(false)}
          onSave={(tipo) => {
            updateTicketTipo(ticket.id, tipo)
            setEditingTipo(false)
          }}
        />
      ) : null}
    </div>
  )
}
