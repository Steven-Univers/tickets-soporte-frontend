import Swal from 'sweetalert2'

const ERROR_TOAST_CLASSES = {
  popup: 'swal-error-toast',
  title: 'swal-error-toast-title',
  htmlContainer: 'swal-error-toast-text',
  icon: 'swal-error-toast-icon',
  timerProgressBar: 'swal-error-toast-progress',
} as const

/** Toast de error arriba a la derecha. Si hay `detail`, muestra también el mensaje del backend. */
export function showErrorToast(title: string, detail?: string) {
  const text = detail?.trim()

  void Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'error',
    iconColor: '#f87171',
    title,
    text: text || undefined,
    showConfirmButton: false,
    showCloseButton: false,
    timer: 3000,
    timerProgressBar: true,
    allowOutsideClick: false,
    allowEscapeKey: false,
    customClass: ERROR_TOAST_CLASSES,
  })
}
