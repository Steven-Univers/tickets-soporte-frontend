import { useState } from 'react'
import type { VisibilityState } from '@tanstack/react-table'
import { DataTable } from '@/shared'
import { myTicketColumns } from '../components/myTicketColumns'
import { TicketsToolbar } from '../components/TicketsToolbar'
import { useFilteredTickets } from '../hooks/useOffThreadWork'
import { useEnsureTicketsData, useManagedMyTickets } from '../ticketsQueries'
import type { TicketBitacora, TicketColumnFilters } from '../types/types'

const EMPTY_FILTERS: TicketColumnFilters = {
  fecha: [],
  tipo: [],
  estado: [],
  fechaDesde: '',
  fechaHasta: '',
}

const EMPTY_BITACORAS: Record<string, TicketBitacora> = {}

export function MisTicketsPage() {
  const ownTickets = useManagedMyTickets()
  const { loading, error } = useEnsureTicketsData({ mine: true })
  const [filters, setFilters] = useState<TicketColumnFilters>(EMPTY_FILTERS)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const filtered = useFilteredTickets({
    tickets: ownTickets,
    bitacoras: EMPTY_BITACORAS,
    searchText: '',
    searchColumn: 'all',
    filters,
  })

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <main className="flex min-h-0 w-full flex-1 flex-col overflow-hidden pt-2 pr-6 pb-4 pl-6">
        <TicketsToolbar
          filters={filters}
          columnOptions={filtered.result.columnOptions}
          showSearch={false}
          onFilters={setFilters}
          onClearFilters={() => {
            setFilters(EMPTY_FILTERS)
          }}
        />
        {error && ownTickets.length === 0 && !loading ? (
          <p className="mt-6 text-center text-sm text-gray-500">
            No se pudieron cargar tus tickets.
          </p>
        ) : (
          <div className="mt-3 flex min-h-0 flex-1 flex-col">
            <DataTable
              data={filtered.result.rows}
              columns={myTicketColumns}
              columnVisibility={columnVisibility}
              onColumnVisibilityChange={setColumnVisibility}
              isLoading={loading || (filtered.pending && filtered.result.rows.length === 0)}
            />
          </div>
        )}
      </main>
    </div>
  )
}
