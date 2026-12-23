import { useEffect, useId } from 'react'
import { X } from 'lucide-react'
import { ButtonComponent, Skeleton, TextField } from '@/shared'
import { useManagedUser } from '../usersQueries'
import { displayRole } from '../utils/display'
import { UserStatusBadge } from './UserStatusBadge'

function ReadOnlyUserField({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[11px] font-semibold tracking-[0.08em] text-stone-500 uppercase">
        {label}
      </span>
      <TextField value={value} disabled readOnly />
    </div>
  )
}

type UserDetailModalProps = {
  userId: string
  onClose: () => void
}

export function UserDetailModal({ userId, onClose }: UserDetailModalProps) {
  const titleId = useId()
  const { user, loading, error } = useManagedUser(userId)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/35 px-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[min(40rem,calc(100dvh-2rem))] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_18px_50px_rgba(28,25,23,0.18)]"
      >
        <header className="flex items-start justify-between gap-4 border-b border-gray-100 px-7 py-5">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold text-neutral-900">
              Detalle de usuario
            </h2>
            <p className="mt-1 truncate text-sm text-neutral-500">
              {user?.nombre ?? 'Consulta la información registrada'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-auto px-7 py-6">
          {loading && !user ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : !user ? (
            <p className="py-8 text-center text-sm text-gray-500">
              {error ? 'No se pudo cargar el usuario.' : 'No se encontró el usuario.'}
            </p>
          ) : (
            <>
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-stone-900">
                  Información del usuario
                </h3>
                <UserStatusBadge status={user.estatus} />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <ReadOnlyUserField label="Nombre" value={user.nombre} />
                <ReadOnlyUserField label="Correo" value={user.correo} />
                <ReadOnlyUserField label="Rol" value={displayRole(user.rol)} />
                <ReadOnlyUserField
                  label="Fecha de creación"
                  value={user.fechaCreacion}
                />
              </div>
            </>
          )}
        </div>

        <footer className="flex justify-end border-t border-gray-100 px-7 py-4">
          <ButtonComponent variant="danger" onClick={onClose}>
            Cerrar
          </ButtonComponent>
        </footer>
      </section>
    </div>
  )
}
