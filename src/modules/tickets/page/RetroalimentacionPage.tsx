import { useMemo, useState } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import { Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { RowActionButton, RowActions } from '@/shared'
import { RetroalimentacionModal } from '../components/RetroalimentacionModal'
import { TicketsDataTable } from '../components/TicketsDataTable'
import { useFilteredRetros } from '../hooks/useOffThreadWork'
import {
  useClienteRetros,
  useEnsureTicketsData,
  useManagedTickets,
} from '../ticketsQueries'
import { sanitizeBusqueda } from '../utils/sanitize'

type RetroRow = {
  ticketId: string
  fecha: string
  nombre: string
  tecnico: string
  calificacionAtencion: number
  calificacionSolucion: number
  problemaSolucionado: boolean
  comentarioCliente: string
}

const columnHelper = createColumnHelper<RetroRow>()

const textCell = (value: string) => (
  <span className="block max-w-full truncate text-gray-500">{value}</span>
)

function RetroActions({
  ticketId,
  onView,
}: {
  ticketId: string
  onView: () => void
}) {
  const navigate = useNavigate()

  return (
    <RowActions>
      <RowActionButton intent="view" label="Ver retroalimentación" onClick={onView} />
      <RowActionButton
        intent="bitacora"
        label="Ver bitácora"
        onClick={() => {
          void navigate(`/retroalimentacion/${ticketId}/bitacora`)
        }}
      />
    </RowActions>
  )
}

export function RetroalimentacionPage() {
  const tickets = useManagedTickets()
  const retros = useClienteRetros()
  const { loading } = useEnsureTicketsData({ tickets: true, retros: true })
  const [searchText, setSearchText] = useState('')
  const [selected, setSelected] = useState<RetroRow | null>(null)

  const filtered = useFilteredRetros({ tickets, retros, searchText })
  const rows = filtered.result ?? []

  const columns = useMemo(
    () => [
      columnHelper.accessor('fecha', {
        id: 'fecha',
        header: 'Fecha',
        size: 160,
        cell: (info) => textCell(info.getValue()),
      }),
      columnHelper.accessor('nombre', {
        id: 'nombre',
        header: 'Nombre',
        size: 240,
        cell: (info) => (
          <span className="block max-w-full truncate font-medium text-gray-500">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor('tecnico', {
        id: 'tecnico',
        header: 'Técnico asignado',
        size: 240,
        cell: (info) => textCell(info.getValue()),
      }),
      columnHelper.display({
        id: 'acciones',
        header: 'Acciones',
        size: 140,
        enableSorting: false,
        cell: (info) => (
          <RetroActions
            ticketId={info.row.original.ticketId}
            onView={() => setSelected(info.row.original)}
          />
        ),
      }),
    ],
    [],
  )

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <main className="flex min-h-0 w-full flex-1 flex-col overflow-hidden pt-2 pr-6 pb-4 pl-6">
        <div className="flex w-full flex-col gap-1.5 bg-white py-2">
          <span className="ml-1 text-sm font-medium text-slate-500">Buscador</span>
          <label className="flex h-11 max-w-xl items-center gap-2 rounded-full border-2 border-gray-200 bg-white px-4 shadow-2xs focus-within:border-amber-500">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchText}
              onChange={(event) => setSearchText(sanitizeBusqueda(event.target.value))}
              placeholder="Busca por fecha, nombre o técnico..."
              maxLength={80}
              className="w-full border-none bg-transparent p-0 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
          </label>
        </div>

        <div className="mt-3 flex min-h-0 flex-1 flex-col">
          <TicketsDataTable
            data={rows}
            columns={columns}
            isLoading={loading || (filtered.pending && rows.length === 0)}
          />
        </div>
      </main>

      {selected ? (
        <RetroalimentacionModal
          nombre={selected.nombre}
          calificacionAtencion={selected.calificacionAtencion}
          calificacionSolucion={selected.calificacionSolucion}
          problemaSolucionado={selected.problemaSolucionado}
          comentarioCliente={selected.comentarioCliente}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </div>
  )
}
