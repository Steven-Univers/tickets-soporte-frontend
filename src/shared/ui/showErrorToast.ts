import Swal from 'sweetalert2'

export function showErrorToast(title: string) {
  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    showCloseButton: true,
    timer: 3000,
    timerProgressBar: true,
    allowOutsideClick: false,
    allowEscapeKey: false,
    didOpen: (toast) => {
      const bar = toast.querySelector<HTMLElement>('.swal2-timer-progress-bar')
      if (bar) bar.style.background = '#ef4444'
    },
  })

  void Toast.fire({
    icon: 'error',
    title,
  })
}
