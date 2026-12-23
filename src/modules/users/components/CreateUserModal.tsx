import { useCallback, useEffect, useId } from 'react'
import { X } from 'lucide-react'
import Swal from 'sweetalert2'
import { ButtonComponent } from '@/shared'
import { useCreateUserForm } from '../hooks/useCreateUserForm'
import { confirmDiscardCreateUser } from '../utils/submitAlerts'
import { CreateUserFormCard } from './CreateUserFormCard'

type CreateUserModalProps = {
  onClose: () => void
}

export function CreateUserModal({ onClose }: CreateUserModalProps) {
  const titleId = useId()
  const formId = useId()
  const { values, errors, submitting, setField, onSubmit } = useCreateUserForm(onClose)
  const dirty = Boolean(
    values.nombre.trim() ||
      values.correo.trim() ||
      values.contrasena ||
      values.rol,
  )

  const requestClose = useCallback(async () => {
    if (submitting) return
    if (dirty) {
      const discard = await confirmDiscardCreateUser()
      if (!discard) return
    }
    onClose()
  }, [dirty, onClose, submitting])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (Swal.isVisible()) return
      if (document.querySelector('[role="listbox"]')) return
      void requestClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [requestClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/35 px-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) void requestClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[min(44rem,calc(100dvh-2rem))] w-full max-w-2xl flex-col overflow-visible rounded-2xl bg-white shadow-[0_18px_50px_rgba(28,25,23,0.18)]"
      >
        <header className="flex items-start justify-between gap-4 border-b border-gray-100 px-7 py-5">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold text-neutral-900">
              Crear usuario
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Completa los datos para registrar un nuevo usuario
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => {
              void requestClose()
            }}
            className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-visible px-7 py-6">
          <CreateUserFormCard
            formId={formId}
            values={values}
            errors={errors}
            setField={setField}
            onSubmit={(event) => {
              void onSubmit(event)
            }}
          />
        </div>

        <footer className="relative z-0 flex justify-end gap-3 border-t border-gray-100 px-7 py-4">
          <ButtonComponent
            variant="danger"
            onClick={() => {
              void requestClose()
            }}
            disabled={submitting}
          >
            Cerrar
          </ButtonComponent>
          <ButtonComponent
            type="submit"
            form={formId}
            variant="success"
            disabled={submitting}
            isLoading={submitting}
            loadingText="Creando..."
          >
            Crear usuario
          </ButtonComponent>
        </footer>
      </section>
    </div>
  )
}
