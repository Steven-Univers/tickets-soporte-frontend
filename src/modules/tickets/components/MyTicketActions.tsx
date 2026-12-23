import { RowActions } from '@/shared'
import { ViewMyTicketButton } from './ViewMyTicketButton'

export function MyTicketActions({ id }: { id: string }) {
  return (
    <RowActions>
      <ViewMyTicketButton id={id} />
    </RowActions>
  )
}
