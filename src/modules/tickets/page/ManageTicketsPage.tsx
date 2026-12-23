import { useState } from 'react'
import type { VisibilityState } from '@tanstack/react-table'
import { DataTable } from '@/shared'
import { ticketColumns } from '../components/ticketColumns'
import { TicketsToolbar } from '../components/TicketsToolbar'
import { useFilteredTickets } from '../hooks/useOffThreadWork'
import {
  useEnsureTicketsData,
  useManagedTickets,
  useTicketBitacoras,
} from '../ticketsQueries'
import {
  type TicketColumnFilters,
  type TicketSearchColumn,
} from '../types/types'
import { sanitizeBusqueda } from '../utils/sanitize'

const EMPTY_FILTERS: TicketColumnFilters = {
  fecha: [],
  tipo: [],
  estado: [],
  fechaDesde: '',
  fechaHasta: '',
}

export function ManageTicketsPage() {
  const managedTickets = useManagedTickets()
  const bitacoras = useTicketBitacoras()
  const { loading } = useEnsureTicketsData({
    tickets: true,
    bitacoras: true,
  })
  const [searchText, setSearchText] = useState('')
  const [searchColumn, setSearchColumn] = useState<TicketSearchColumn>('all')
  const [filters, setFilters] = useState<TicketColumnFilters>(EMPTY_FILTERS)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const filtered = useFilteredTickets({
    tickets: managedTickets,
    bitacoras,
    searchText,
    searchColumn,
    filters,
  })

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <main className="flex min-h-0 w-full flex-1 flex-col overflow-hidden pt-2 pr-6 pb-4 pl-6">
          <TicketsToolbar
            searchText={searchText}
            searchColumn={searchColumn}
            filters={filters}
            columnOptions={filtered.result.columnOptions}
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
              data={filtered.result.rows}
              columns={ticketColumns}
              columnVisibility={columnVisibility}
              onColumnVisibilityChange={setColumnVisibility}
              isLoading={loading || (filtered.pending && filtered.result.rows.length === 0)}
            />
          </div>
      </main>
    </div>
  )
}
