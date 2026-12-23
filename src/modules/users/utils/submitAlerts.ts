import Swal from 'sweetalert2'

const locked = {
  allowOutsideClick: false,
  allowEscapeKey: false,
} as const

/** Confirmación antes de crear el usuario. */
export async function confirmCreateUser(nombre: string): Promise<boolean> {
  const result = await Swal.fire({
    ...locked,
    icon: 'warning',
    title: '¿Crear usuario?',
    text: `¿Deseas crear a "${nombre}" como usuario?`,
    showCancelButton: true,
    showCloseButton: true,
    confirmButtonText: 'Crear',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#ef4444',
    reverseButtons: true,
  })

  return result.isConfirmed
}

/** Aviso al cerrar el modal de crear usuario con datos escritos. */
export async function confirmDiscardCreateUser(): Promise<boolean> {
  const result = await Swal.fire({
    ...locked,
    icon: 'warning',
    title: 'Se perderán los cambios',
    text: 'Si cierras ahora, los cambios no se guardarán.',
    showCancelButton: true,
    confirmButtonText: 'Seguir editando',
    cancelButtonText: 'Salir',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#ef4444',
    reverseButtons: true,
  })

  return result.dismiss === Swal.DismissReason.cancel
}

/** Confirmación antes de eliminar un usuario. */
export async function confirmDeleteUser(nombre: string): Promise<boolean> {
  const result = await Swal.fire({
    ...locked,
    icon: 'warning',
    title: '¿Eliminar usuario?',
    text: `¿Deseas eliminar a "${nombre}"? Esta acción no se puede deshacer.`,
    showCancelButton: true,
    showCloseButton: true,
    confirmButtonText: 'Eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#22c55e',
    reverseButtons: true,
  })

  return result.isConfirmed
}

/** Alerta con temporizador tras eliminar el usuario. */
export async function showUserDeletedAlert(): Promise<void> {
  await Swal.fire({
    ...locked,
    icon: 'success',
    title: 'Usuario eliminado',
    text: 'El usuario se eliminó correctamente.',
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false,
    showCloseButton: true,
  })
}

/** Popup con el motivo del fallo al eliminar el usuario. */
export async function showUserDeleteErrorAlert(message: string): Promise<void> {
  await Swal.fire({
    ...locked,
    icon: 'error',
    title: 'No se pudo eliminar el usuario',
    text: message,
    confirmButtonText: 'Entendido',
    confirmButtonColor: '#ef4444',
    showCloseButton: true,
  })
}
