import { useId } from 'react'
import { LogOut, UserRound } from 'lucide-react'
import { TextField } from '@/shared'
import { ChangePasswordPanel } from '../components/ChangePasswordPanel'

type UserSettingsPageProps = {
  correo: string
  onLogout: () => void
}

function displayName(correo: string) {
  const local = correo.split('@')[0]?.trim() ?? ''
  if (!local) return 'Usuario'

  return local
    .replace(/[._+-]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase('es-MX'))
}

function ReadOnlyAccountField({
  label,
  value,
}: {
  label: string
  value: string
}) {
  const fieldId = useId()

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={fieldId}
        className="text-[11px] font-semibold tracking-[0.08em] text-stone-500 uppercase"
      >
        {label}
      </label>
      <TextField id={fieldId} value={value} disabled readOnly />
      <p className="text-xs text-stone-400">No editable</p>
    </div>
  )
}

export function UserSettingsPage({ correo, onLogout }: UserSettingsPageProps) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-auto bg-white">
      <main className="mx-auto w-full max-w-4xl px-6 pt-6 pb-10">
        <header className="mb-4">
          <h2 className="text-2xl font-bold tracking-tight text-stone-950">
            Panel de Configuración
          </h2>
          <p className="mt-0.5 text-sm text-stone-500">
            Gestiona la seguridad y preferencias de tu cuenta
          </p>
        </header>

        <section className="rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="px-6 py-5">
            <div className="mb-5 flex items-center gap-2.5">
              <UserRound className="h-5 w-5 text-amber-500" strokeWidth={2} />
              <h3 className="text-base font-semibold text-stone-900">
                Información de Cuenta
              </h3>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <ReadOnlyAccountField
                label="Nombre de usuario"
                value={displayName(correo)}
              />
              <ReadOnlyAccountField label="Correo electrónico" value={correo} />
            </div>
          </div>

          <ChangePasswordPanel correo={correo} />

          <div className="flex justify-end border-t border-stone-100 px-6 py-5">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-rose-100 px-4 py-2.5 text-sm font-semibold text-rose-500 transition hover:bg-rose-200"
            >
              <LogOut className="h-4 w-4" />
              Cerrar Sesión
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}
