import Swal from 'sweetalert2'

const locked = {
  allowOutsideClick: false,
  allowEscapeKey: false,
} as const

/** Confirmación Enviar / Cancelar antes de mandar el ticket. */
export async function confirmSendTicket(): Promise<boolean> {
  const result = await Swal.fire({
    ...locked,
    icon: 'warning',
    title: '¿Enviar ticket?',
    text: '¿Deseas enviar este ticket de soporte?',
    showCancelButton: true,
    showCloseButton: true,
    confirmButtonText: 'Enviar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#ef4444',
    reverseButtons: true,
  })

  return result.isConfirmed
}

/** Alerta con temporizador tras un envío exitoso. Solo se cierra al terminar el tiempo. */
export async function showTicketSentAlert(): Promise<void> {
  await Swal.fire({
    ...locked,
    icon: 'success',
    title: 'Enviado correctamente',
    text: 'Tu ticket se envió correctamente.',
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false,
    showCancelButton: false,
    showCloseButton: false,
    allowEnterKey: false,
  })
}

/** Popup con el motivo del fallo. Los campos del formulario se conservan. */
export async function showTicketSendErrorAlert(message: string): Promise<void> {
  await Swal.fire({
    ...locked,
    icon: 'error',
    title: 'No se pudo enviar el ticket',
    text: message,
    confirmButtonText: 'Entendido',
    confirmButtonColor: '#ef4444',
    showCloseButton: true,
  })
}
