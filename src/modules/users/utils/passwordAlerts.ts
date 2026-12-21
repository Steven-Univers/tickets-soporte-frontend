import Swal from 'sweetalert2'

/** Pregunta antes de abrir el modal de revalidación. */
export async function confirmPasswordChange(): Promise<boolean> {
  const result = await Swal.fire({
    icon: 'warning',
    iconColor: '#f6b17a',
    title: '¿Confirmar cambio de contraseña?',
    text: 'Se le solicitará ingresar su correo y la nueva contraseña para confirmar el cambio.',
    showCancelButton: true,
    confirmButtonText: 'Sí, continuar',
    cancelButtonText: 'No, cancelar',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#ef4444',
    reverseButtons: false,
    buttonsStyling: false,
    allowOutsideClick: false,
    allowEscapeKey: false,
    width: 460,
    customClass: {
      popup: 'rounded-2xl',
      title: 'text-stone-700! text-[28px]! font-bold! leading-tight!',
      htmlContainer: 'text-stone-400! text-base!',
      actions: 'gap-3!',
      confirmButton:
        'rounded-lg! bg-green-500! px-5! py-2.5! text-sm! font-semibold! text-white! shadow-none!',
      cancelButton:
        'rounded-lg! bg-red-500! px-5! py-2.5! text-sm! font-semibold! text-white! shadow-none!',
    },
  })

  return result.isConfirmed
}

/** Aviso tras guardar una contraseña válida en esta pantalla. */
export async function showPasswordUpdatedAlert(): Promise<void> {
  await Swal.fire({
    icon: 'success',
    title: 'Contraseña actualizada',
    text: 'Tu contraseña se actualizó correctamente.',
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false,
    showCloseButton: true,
    allowOutsideClick: false,
    allowEscapeKey: false,
  })
}
