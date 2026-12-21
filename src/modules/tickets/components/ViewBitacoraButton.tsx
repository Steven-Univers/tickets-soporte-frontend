import { useNavigate } from 'react-router-dom'
import { RowActionButton } from '@/shared'

export function ViewBitacoraButton({ id }: { id: string }) {
  const navigate = useNavigate()

  return (
    <RowActionButton
      intent="bitacora"
      label="Revisar bitácora"
      onClick={() => {
        void navigate(`/gestion/${id}/bitacora/revisar`)
      }}
    />
  )
}
