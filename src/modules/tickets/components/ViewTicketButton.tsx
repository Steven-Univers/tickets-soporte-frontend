import { useNavigate } from 'react-router-dom'
import { RowActionButton } from '@/shared'

export function ViewTicketButton({ id }: { id: string }) {
  const navigate = useNavigate()

  return (
    <RowActionButton
      intent="view"
      label="Ver detalles"
      onClick={() => {
        void navigate(`/gestion/${id}`)
      }}
    />
  )
}
