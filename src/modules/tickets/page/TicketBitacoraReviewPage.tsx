import { useNavigate, useParams } from 'react-router-dom'
import { BackButton, ButtonComponent } from '@/shared'
import { DetailReadArea, DetailReadField } from '../components/DetailFields'
import { DetailPageSkeleton } from '../components/DetailPageSkeleton'
import { TicketGallery } from '../components/TicketGallery'
import {
  useEnsureTicketsData,
  useManagedTicket,
  useTicketBitacora,
} from '../ticketsQueries'

function formatBitacoraStamp(iso: string) {
  const date = new Date(iso)
  const pad = (value: number) => String(value).padStart(2, '0')

  return {
    fecha: `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`,
    hora: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  }
}

export function TicketBitacoraReviewPage() {
  const { ticketId } = useParams()
  const navigate = useNavigate()
  const ticket = useManagedTicket(ticketId)
  const bitacora = useTicketBitacora(ticketId)
  const { loading } = useEnsureTicketsData({
    tickets: true,
    bitacoraTicketId: ticketId,
  })
  const stamp = bitacora ? formatBitacoraStamp(bitacora.fecha) : null

  const goBack = () => {
    void navigate('/gestion')
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <main className="min-h-0 min-w-0 flex-1 overflow-auto px-6 py-5">
        {loading && (!ticket || !bitacora) ? (
          <>
            <BackButton onClick={goBack} />
            <DetailPageSkeleton />
          </>
        ) : !ticket || !bitacora || !stamp ? (
          <>
            <BackButton onClick={goBack} />
            <p className="mt-10 text-center text-sm text-gray-500">
              {!ticket
                ? 'No se encontró el ticket.'
                : 'Este ticket no tiene bitácora.'}
            </p>
          </>
        ) : (
          <div className="relative">
            <BackButton onClick={goBack} className="lg:absolute lg:top-0 lg:left-0" />

            <div className="mx-auto mt-4 grid w-full min-w-0 max-w-6xl items-start gap-6 lg:mt-0 lg:grid-cols-[minmax(0,1fr)_36rem_minmax(20rem,1fr)] lg:gap-8">
              <div className="hidden lg:block" aria-hidden="true" />

              <div className="order-1 ml-auto flex w-full max-w-sm flex-col gap-6 lg:order-0 lg:col-start-3 lg:row-start-1 lg:ml-0 lg:max-w-none">
                <div>
                  <p className="text-base font-semibold text-neutral-900">
                    Última edición
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-8 gap-y-2">
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-neutral-900">
                        Fecha
                      </p>
                      <p className="mt-1 text-base text-neutral-500">
                        {stamp.fecha}
                      </p>
                    </div>
                    <div>
                      <p className="text-base font-semibold text-neutral-900">
                        Hora
                      </p>
                      <p className="mt-1 text-base text-neutral-500">
                        {stamp.hora}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-base font-semibold text-neutral-900">
                    ¿Se envió la encuesta de retroalimentación?
                  </p>
                  <p className="mt-1 text-base text-pretty text-neutral-500">
                    {bitacora.encuestaCorreo
                      ? `Se envió a "${bitacora.encuestaCorreo}"`
                      : 'No'}
                  </p>
                </div>
              </div>

              <section className="order-3 mx-auto w-full min-w-0 max-w-xl rounded-2xl border border-gray-200 bg-white px-9 py-8 shadow-[0_10px_30px_rgba(28,25,23,0.08)] lg:order-0 lg:col-start-2 lg:row-start-1">
                <TicketGallery
                  key={`${ticket.id}-${bitacora.id}`}
                  ticketId={ticket.id}
                  bitacoraId={bitacora.id}
                  adjuntos={bitacora.adjuntos}
                />

                <div className="mt-9">
                  <DetailReadField
                    label="Estatus del problema"
                    value={bitacora.estatus}
                  />
                </div>

                <div className="mt-6">
                  <DetailReadArea
                    label="Descripción de la solución"
                    value={bitacora.descripcionSolucion}
                  />
                </div>

                <div className="mt-9 flex items-center justify-center">
                  <ButtonComponent
                    onClick={() => {
                      void navigate(`/gestion/${ticket.id}/bitacora`, {
                        state: { from: 'revisar' },
                      })
                    }}
                  >
                    Editar bitácora
                  </ButtonComponent>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
