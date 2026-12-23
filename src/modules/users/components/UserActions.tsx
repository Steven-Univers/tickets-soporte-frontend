import { getApiErrorMessage, RowActionButton, RowActions } from '@/shared'
import { useDeleteUser } from '../usersMutations'
import {
  confirmDeleteUser,
  showUserDeleteErrorAlert,
  showUserDeletedAlert,
} from '../utils/submitAlerts'

export function UserActions({
  id,
  nombre,
  onView,
}: {
  id: string
  nombre: string
  onView: () => void
}) {
  const deleteUser = useDeleteUser()

  return (
    <RowActions>
      <RowActionButton intent="view" label="Ver detalles" onClick={onView} />
      <RowActionButton
        intent="delete"
        label="Eliminar"
        disabled={deleteUser.isPending}
        onClick={() => {
          void (async () => {
            const confirmed = await confirmDeleteUser(nombre)
            if (!confirmed) return

            try {
              await deleteUser.mutateAsync(id)
              await showUserDeletedAlert()
            } catch (error) {
              await showUserDeleteErrorAlert(
                getApiErrorMessage(
                  error,
                  'No se pudo eliminar el usuario. Inténtalo de nuevo.',
                ),
              )
            }
          })()
        }}
      />
    </RowActions>
  )
}
