import { RowActions } from '@/shared'
import { useTicketBitacora } from '../ticketsQueries'
import { ViewBitacoraButton } from './ViewBitacoraButton'
import { ViewTicketButton } from './ViewTicketButton'

export function TicketActions({ id }: { id: string }) {
  const bitacora = useTicketBitacora(id)

  return (
    <RowActions>
      <ViewTicketButton id={id} />
      {bitacora ? <ViewBitacoraButton id={id} /> : null}
    </RowActions>
  )
}
