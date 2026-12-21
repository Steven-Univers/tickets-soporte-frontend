import { useId, useState, type FormEvent } from 'react'
import { ChevronDown, Lock } from 'lucide-react'
import {
  confirmPasswordChange,
  showPasswordUpdatedAlert,
} from '../utils/passwordAlerts'
import { isStrongPassword } from '../utils/passwordRules'
import { sanitizeContrasena } from '../utils/sanitize'
import { ConfirmPasswordModal } from './ConfirmPasswordModal'
import { PasswordField } from './PasswordField'
import { PasswordStrength } from './PasswordStrength'

type PasswordErrors = {
  actual?: string
  nueva?: string
  confirmar?: string
}

function validatePassword(
  actual: string,
  nueva: string,
  confirmar: string,
): PasswordErrors {
  const errors: PasswordErrors = {}

  if (!actual) errors.actual = 'La contraseña actual es obligatoria'
  if (!nueva) errors.nueva = 'La nueva contraseña es obligatoria'
  else if (actual && nueva === actual) {
    errors.nueva = 'La nueva contraseña debe ser distinta a la actual'
  }

  if (!confirmar) errors.confirmar = 'Confirma la nueva contraseña'
  else if (nueva && confirmar !== nueva) {
    errors.confirmar = 'Las contraseñas no coinciden'
  }

  return errors
}

export function ChangePasswordPanel({ correo }: { correo: string }) {
  const panelId = useId()
  const fieldId = useId()
  const [open, setOpen] = useState(false)
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [errors, setErrors] = useState<PasswordErrors>({})
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingPassword, setPendingPassword] = useState('')

  function resetForm() {
    setActual('')
    setNueva('')
    setConfirmar('')
    setErrors({})
    setPendingPassword('')
    setConfirmOpen(false)
    setOpen(false)
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const actualLimpia = sanitizeContrasena(actual)
    const nuevaLimpia = sanitizeContrasena(nueva)
    const confirmarLimpia = sanitizeContrasena(confirmar)
    const nextErrors = validatePassword(actualLimpia, nuevaLimpia, confirmarLimpia)

    setActual(actualLimpia)
    setNueva(nuevaLimpia)
    setConfirmar(confirmarLimpia)
    setErrors(nextErrors)

    if (
      nextErrors.actual ||
      nextErrors.nueva ||
      nextErrors.confirmar ||
      !isStrongPassword(nuevaLimpia)
    ) {
      return
    }

    void (async () => {
      const accepted = await confirmPasswordChange()
      if (!accepted) return
      setPendingPassword(nuevaLimpia)
      setConfirmOpen(true)
    })()
  }

  return (
    <div className="border-t border-stone-100">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-6 py-5 text-left"
      >
        <span className="flex items-center gap-2.5">
          <Lock className="h-5 w-5 text-amber-500" strokeWidth={2} />
          <span className="text-base font-semibold text-stone-900">
            Cambiar Contraseña
          </span>
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-stone-400 transition-transform duration-300 ease-out motion-reduce:transition-none ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div
        id={panelId}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden" inert={!open}>
        <form
          className="flex flex-col gap-4 px-6 pb-6"
          onSubmit={onSubmit}
          noValidate
        >
          <PasswordField
            id={`${fieldId}-actual`}
            name="contrasena-actual"
            label="Contraseña actual"
            value={actual}
            error={errors.actual}
            autoComplete="current-password"
            filled={actual.length > 0}
            onFocus={() =>
              setErrors((current) => ({ ...current, actual: undefined }))
            }
            onChange={(value) => {
              setActual(sanitizeContrasena(value))
              setErrors((current) => ({ ...current, actual: undefined }))
            }}
          />

          <div>
            <PasswordField
              id={`${fieldId}-nueva`}
              name="contrasena-nueva"
              label="Nueva contraseña"
              value={nueva}
              error={errors.nueva}
              autoComplete="new-password"
              onFocus={() =>
                setErrors((current) => ({ ...current, nueva: undefined }))
              }
              onChange={(value) => {
                setNueva(sanitizeContrasena(value))
                setErrors((current) => ({ ...current, nueva: undefined }))
              }}
            />
            <PasswordStrength value={nueva} />
          </div>

          <PasswordField
            id={`${fieldId}-confirmar`}
            name="contrasena-confirmar"
            label="Confirmar nueva contraseña"
            value={confirmar}
            error={errors.confirmar}
            autoComplete="new-password"
            onFocus={() =>
              setErrors((current) => ({ ...current, confirmar: undefined }))
            }
            onChange={(value) => {
              setConfirmar(sanitizeContrasena(value))
              setErrors((current) => ({ ...current, confirmar: undefined }))
            }}
          />

          {/* <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
            <input
              type="checkbox"
              checked={revokeSessions}
              onChange={(event) => setRevokeSessions(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-amber-500"
            />
            <span>
              <span className="block text-sm font-semibold text-stone-800">
                Cerrar sesiones activas
              </span>
              <span className="mt-0.5 block text-sm text-stone-400">
                Si está activo, se revocarán los demás dispositivos al cambiar la
                contraseña.
              </span>
            </span>
          </label> */}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-xl bg-amber-500 text-sm font-semibold text-white transition hover:bg-amber-600"
            >
              Guardar Cambios
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-xl bg-stone-100 text-sm font-semibold text-stone-500 transition hover:bg-stone-200"
            >
              Cancelar
            </button>
          </div>
        </form>
        </div>
      </div>

      {confirmOpen ? (
        <ConfirmPasswordModal
          expectedCorreo={correo}
          expectedPassword={pendingPassword}
          onClose={() => setConfirmOpen(false)}
          onConfirmed={() => {
            setConfirmOpen(false)
            resetForm()
            void showPasswordUpdatedAlert()
          }}
        />
      ) : null}
    </div>
  )
}
