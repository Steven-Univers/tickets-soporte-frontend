import { useMemo } from 'react'
import { TicketFormCard } from '../components/TicketFormCard'

type UserTicketFormPageProps = {
  nombre: string
  correo: string
}

export function UserTicketFormPage({ nombre, correo }: UserTicketFormPageProps) {
  const identity = useMemo(() => ({ nombre, correo }), [nombre, correo])

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <main className="min-h-0 min-w-0 flex-1 overflow-auto px-6 py-5">
        <div className="mt-6">
          <TicketFormCard identity={identity} embedded />
        </div>
      </main>
    </div>
  )
}
