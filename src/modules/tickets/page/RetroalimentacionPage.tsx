import { useMemo, useState } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import type { VisibilityState } from '@tanstack/react-table'
import { useNavigate } from 'react-router-dom'
import { DataTable, RowActionButton, RowActions } from '@/shared'
import { RetroalimentacionModal } from '../components/RetroalimentacionModal'
import { TicketsToolbar } from '../components/TicketsToolbar'
import { useFilteredRetros } from '../hooks/useOffThreadWork'
import {
  useClienteRetros,
  useEnsureTicketsData,
  useManagedTickets,
} from '../ticketsQueries'
import {
  type RetroColumnFilters,
  type RetroSearchColumn,
} from '../types/types'
import { sanitizeBusqueda } from '../utils/sanitize'

type RetroRow = {
  ticketId: string
  fecha: string
  nombre: string
  correo: string
  tecnico: string
  calificacionAtencion: number
  calificacionSolucion: number
  problemaSolucionado: boolean
  comentarioCliente: string
}

const columnHelper = createColumnHelper<RetroRow>()

const EMPTY_FILTERS: RetroColumnFilters = {
  tecnico: [],
  fecha: [],
  fechaDesde: '',
  fechaHasta: '',
}

const SEARCH_COLUMNS: Array<{ value: RetroSearchColumn; label: string }> = [
  { value: 'all', label: 'Todo' },
  { value: 'nombre', label: 'Nombre' },
  { value: 'tecnico', label: 'Técnico asignado' },
]

const FILTER_FIELDS = [
  { value: 'tecnico', label: 'Técnico asignado' },
  { value: 'fecha', label: 'Fecha' },
  { value: 'rangoFecha', label: 'Rangos de fecha', kind: 'dateRange' as const },
]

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
  const [searchColumn, setSearchColumn] = useState<RetroSearchColumn>('all')
  const [filters, setFilters] = useState<RetroColumnFilters>(EMPTY_FILTERS)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [selected, setSelected] = useState<RetroRow | null>(null)

  const filtered = useFilteredRetros({
    tickets,
    retros,
    searchText,
    searchColumn,
    filters,
  })
  const rows = filtered.result.rows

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
        <TicketsToolbar
          searchText={searchText}
          searchColumn={searchColumn}
          filters={filters}
          columnOptions={filtered.result.columnOptions}
          searchColumns={SEARCH_COLUMNS}
          filterFields={FILTER_FIELDS}
          emptyFilters={EMPTY_FILTERS}
          onSearchText={(value) => setSearchText(sanitizeBusqueda(value))}
          onSearchColumn={setSearchColumn}
          onFilters={setFilters}
          onClearFilters={() => {
            setSearchText('')
            setSearchColumn('all')
            setFilters(EMPTY_FILTERS)
          }}
        />
        <div className="mt-3 flex min-h-0 flex-1 flex-col">
          <DataTable
            data={rows}
            columns={columns}
            columnVisibility={columnVisibility}
            onColumnVisibilityChange={setColumnVisibility}
            isLoading={loading || (filtered.pending && rows.length === 0)}
          />
        </div>
      </main>

      {selected ? (
        <RetroalimentacionModal
          nombre={selected.nombre}
          correo={selected.correo}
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
