import Swal from 'sweetalert2'
import { showErrorToast } from '@/shared'

const locked = {
  allowOutsideClick: false,
  allowEscapeKey: false,
} as const

/** Error de carga en Gestión de tickets. Muestra el motivo que envía el backend. */
export function showGestionErrorAlert(message: string): void {
  showErrorToast('No se pudieron cargar los tickets', message)
}

/** Aviso al salir de la edición con cambios sin guardar. */
export async function confirmDiscardBitacora(): Promise<boolean> {
  const result = await Swal.fire({
    ...locked,
    icon: 'warning',
    title: 'Se perderán los cambios',
    text: 'Si sales ahora, los cambios de la bitácora no se guardarán.',
    showCancelButton: true,
    confirmButtonText: 'Seguir editando',
    cancelButtonText: 'Salir',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#ef4444',
    reverseButtons: true,
  })

  // reverseButtons deja el cancelar a la izquierda. Salir es ese botón.
  return result.dismiss === Swal.DismissReason.cancel
}

/** Confirmación antes de guardar cambios en una bitácora existente. */
export async function confirmSaveBitacora(): Promise<boolean> {
  const result = await Swal.fire({
    ...locked,
    icon: 'warning',
    title: '¿Guardar cambios?',
    text: '¿Deseas guardar los cambios de esta bitácora?',
    showCancelButton: true,
    showCloseButton: true,
    confirmButtonText: 'Guardar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#ef4444',
    reverseButtons: true,
  })

  return result.isConfirmed
}

/** Confirmación Enviar / Cancelar antes de guardar la bitácora. */
export async function confirmSendBitacora(): Promise<boolean> {
  const result = await Swal.fire({
    ...locked,
    icon: 'warning',
    title: '¿Enviar bitácora?',
    text: '¿Deseas guardar la bitácora de este ticket?',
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

/** Alerta con temporizador tras guardar la bitácora. */
export async function showBitacoraSentAlert(): Promise<void> {
  await Swal.fire({
    ...locked,
    icon: 'success',
    title: 'Bitácora enviada',
    text: 'La bitácora se guardó correctamente.',
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false,
    showCloseButton: true,
  })
}

/** Confirma si se envía o se reenvía la encuesta desde Editar bitácora. */
export async function askConfirmEncuesta(reenviar: boolean): Promise<boolean> {
  const result = await Swal.fire({
    ...locked,
    icon: 'question',
    title: reenviar ? '¿Reenviar encuesta?' : '¿Enviar encuesta?',
    text: reenviar
      ? '¿Deseas reenviar la encuesta al cliente?'
      : '¿Deseas enviar la encuesta al cliente?',
    showCancelButton: true,
    confirmButtonText: 'Sí',
    cancelButtonText: 'No',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#ef4444',
    reverseButtons: true,
  })

  return result.isConfirmed
}

/** Tras enviar la bitácora desde el detalle, pregunta si se manda la encuesta. */
export async function askSendEncuesta(): Promise<boolean> {
  const result = await Swal.fire({
    ...locked,
    icon: 'success',
    title: 'Bitácora enviada con éxito',
    text: '¿Deseas enviar la encuesta?',
    showCancelButton: true,
    confirmButtonText: 'Sí',
    cancelButtonText: 'No',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#ef4444',
    reverseButtons: true,
  })

  return result.isConfirmed
}

/** Comentario que acompaña el enlace de la encuesta. Null si se cancela. */
export async function askEncuestaComentario(): Promise<string | null> {
  const result = await Swal.fire({
    ...locked,
    icon: 'question',
    title: 'Comentario de la encuesta',
    text: 'Deja un comentario para el cliente.',
    input: 'textarea',
    inputPlaceholder: 'Escribe un comentario.',
    inputAttributes: { maxlength: '500' },
    showCancelButton: true,
    confirmButtonText: 'Enviar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#ef4444',
    reverseButtons: true,
    inputValidator: (value) => {
      if (!value.trim()) return 'El comentario es obligatorio'
      return undefined
    },
  })

  if (!result.isConfirmed || typeof result.value !== 'string') return null
  const comentario = result.value.trim()
  return comentario || null
}

/** Confirma que el enlace de la encuesta quedó dirigido al correo del cliente. */
export async function showEncuestaEnviada(correo: string): Promise<void> {
  await Swal.fire({
    ...locked,
    icon: 'success',
    title: 'Encuesta enviada',
    text: `Se envió el enlace de la encuesta a ${correo}.`,
    confirmButtonText: 'Continuar',
    confirmButtonColor: '#22c55e',
  })
}

/** Alerta con temporizador tras enviar la encuesta pública. */
export async function showEncuestaRespondidaAlert(): Promise<void> {
  await Swal.fire({
    ...locked,
    icon: 'success',
    title: 'Enviado correctamente',
    text: 'Tu respuesta quedó registrada.',
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false,
    showCancelButton: false,
    showCloseButton: false,
    allowEnterKey: false,
  })
}

/** Popup con el motivo del fallo al enviar la encuesta. Los campos se conservan. */
export async function showEncuestaSendErrorAlert(message: string): Promise<void> {
  await Swal.fire({
    ...locked,
    icon: 'error',
    title: 'No se pudo enviar la encuesta',
    text: message,
    confirmButtonText: 'Entendido',
    confirmButtonColor: '#ef4444',
    showCloseButton: true,
  })
}

/** Popup cuando el enlace de la encuesta no se puede abrir. */
export async function showEncuestaLoadErrorAlert(message: string): Promise<void> {
  await Swal.fire({
    ...locked,
    icon: 'error',
    title: 'No se pudo abrir la encuesta',
    text: message,
    confirmButtonText: 'Entendido',
    confirmButtonColor: '#ef4444',
    showCloseButton: true,
  })
}
