import { Bell, CircleUser } from 'lucide-react'

export function AppHeader({
  title,
  userName,
}: {
  title: string
  userName?: string
}) {
  return (
    <header className="flex h-16 w-full shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6">
      <h1 className="text-xl font-medium text-gray-800">{title}</h1>

      <div className="flex items-center gap-6">
        <div className="hidden border-l border-gray-200 pl-4 lg:block">
          <p className="text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
            Área seleccionada
          </p>
          <p className="max-w-48 truncate text-sm font-medium text-gray-700">
            Soporte técnico
          </p>
        </div>

        <button
          type="button"
          aria-label="Ver notificaciones"
          className="rounded-full p-1 text-gray-600 hover:bg-gray-100 hover:text-gray-950"
        >
          <Bell className="h-6 w-6" strokeWidth={2} />
        </button>

        <div className="flex items-center gap-2 border-l border-gray-200 pl-4">
          <CircleUser className="h-6 w-6 text-gray-700" strokeWidth={2} />
          <span className="max-w-37.5 truncate text-sm font-medium text-gray-700">
            {userName?.trim() || 'Usuario'}
          </span>
        </div>
      </div>
    </header>
  )
}
