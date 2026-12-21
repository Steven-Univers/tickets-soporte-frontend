import { useEffect, useId, useState, type FormEvent } from 'react'
import { UserRound, X } from 'lucide-react'
import { TextField } from '@/shared'
import { sanitizeContrasena } from '../utils/sanitize'
import { PasswordField } from './PasswordField'

const CORREO_MAX = 254

function sanitizeCorreo(value: string) {
  return value
    .replace(/\s/g, '')
    .replace(/[^a-zA-Z0-9.@_+%-]/g, '')
    .slice(0, CORREO_MAX)
}

type ConfirmPasswordModalProps = {
  expectedCorreo: string
  expectedPassword: string
  onClose: () => void
  onConfirmed: () => void
}

type ConfirmErrors = {
  correo?: string
  contrasena?: string
}

export function ConfirmPasswordModal({
  expectedCorreo,
  expectedPassword,
  onClose,
  onConfirmed,
}: ConfirmPasswordModalProps) {
  const titleId = useId()
  const correoId = useId()
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errors, setErrors] = useState<ConfirmErrors>({})

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const correoLimpio = sanitizeCorreo(correo).toLowerCase()
    const nextErrors: ConfirmErrors = {}

    if (!correoLimpio) {
      nextErrors.correo = 'El correo es obligatorio'
    } else if (correoLimpio !== expectedCorreo.toLowerCase()) {
      nextErrors.correo = 'El correo no coincide con el de tu cuenta'
    }

    if (!contrasena) {
      nextErrors.contrasena = 'La nueva contraseña es obligatoria'
    } else if (contrasena !== expectedPassword) {
      nextErrors.contrasena = 'La contraseña no coincide con la nueva contraseña'
    }

    setCorreo(correoLimpio)
    setErrors(nextErrors)
    if (nextErrors.correo || nextErrors.contrasena) return

    onConfirmed()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/35 px-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={onSubmit}
        noValidate
        className="w-full max-w-md rounded-2xl bg-white px-6 py-5 shadow-[0_24px_60px_rgba(28,25,23,0.18)]"
      >
        <header className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
              <UserRound className="h-5 w-5" />
            </span>
            <span>
              <h2 id={titleId} className="text-lg font-semibold text-stone-900">
                Confirmar Cambio
              </h2>
              <p className="text-sm text-stone-400">
                Reingresa tus datos para validar el cambio
              </p>
            </span>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-2" htmlFor={correoId}>
            <span className="text-xs font-semibold tracking-wide text-stone-800 uppercase">
              Correo electrónico
              <span className="ml-0.5 text-red-500" aria-hidden="true">
                *
              </span>
            </span>
            <TextField
              id={correoId}
              autoFocus
              name="confirmar-correo"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={correo}
              maxLength={CORREO_MAX}
              error={Boolean(errors.correo)}
              className="h-12! text-sm!"
              onChange={(event) => {
                setCorreo(sanitizeCorreo(event.target.value))
                setErrors((current) => ({ ...current, correo: undefined }))
              }}
            />
            {errors.correo ? (
              <span className="text-sm text-red-500" role="alert">
                {errors.correo}
              </span>
            ) : null}
          </label>

          <PasswordField
            id={`${correoId}-clave`}
            name="confirmar-nueva"
            label="Nueva contraseña"
            value={contrasena}
            error={errors.contrasena}
            autoComplete="new-password"
            onChange={(value) => {
              setContrasena(sanitizeContrasena(value))
              setErrors((current) => ({ ...current, contrasena: undefined }))
            }}
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-stone-200 px-5 text-sm font-semibold text-stone-600 hover:bg-stone-300"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-amber-200 px-5 text-sm font-semibold text-stone-700 hover:bg-amber-300"
          >
            Confirmar Cambio
          </button>
        </div>
      </form>
    </div>
  )
}
