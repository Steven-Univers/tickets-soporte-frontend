import { useNavigate } from 'react-router-dom'
import { RowActionButton } from '@/shared'

export function ViewMyTicketButton({ id }: { id: string }) {
  const navigate = useNavigate()

  return (
    <RowActionButton
      intent="view"
      label="Ver detalles"
      onClick={() => {
        void navigate(`/mis-tickets/${id}`)
      }}
    />
  )
}
