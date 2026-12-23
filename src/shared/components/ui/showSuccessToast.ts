import Swal from 'sweetalert2'

const SUCCESS_TOAST_CLASSES = {
  popup: 'swal-success-toast',
  title: 'swal-success-toast-title',
  htmlContainer: 'swal-success-toast-text',
  icon: 'swal-success-toast-icon',
  timerProgressBar: 'swal-success-toast-progress',
} as const

/** Toast de éxito arriba a la derecha, con el mismo formato que el de error. */
export function showSuccessToast(title: string, detail?: string) {
  const text = detail?.trim()

  void Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    iconColor: '#4ade80',
    title,
    text: text || undefined,
    showConfirmButton: false,
    showCloseButton: false,
    timer: 3000,
    timerProgressBar: true,
    allowOutsideClick: false,
    allowEscapeKey: false,
    customClass: SUCCESS_TOAST_CLASSES,
  })
}
