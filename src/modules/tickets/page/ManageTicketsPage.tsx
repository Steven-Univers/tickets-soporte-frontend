import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { VisibilityState } from '@tanstack/react-table'
import { TicketsDataTable } from '../components/TicketsDataTable'
import { TicketsHeader } from '../components/TicketsHeader'
import { TicketsSidebar } from '../components/TicketsSidebar'
import { TicketsToolbar } from '../components/TicketsToolbar'
import { MOCK_TICKETS } from '../mockTickets'
import type { ManagedTicket, TicketColumnFilters, TicketSearchColumn } from '../types/types'
import { sanitizeBusqueda } from '../utils/sanitize'

const EMPTY_FILTERS: TicketColumnFilters = {
  estado: '',
  prioridad: '',
  area: '',
  asignado: '',
}

function matchesSearch(ticket: ManagedTicket, column: TicketSearchColumn, text: string) {
  const query = text.trim().toLocaleLowerCase('es-MX')
  if (!query) return true

  const value =
    column === 'all'
      ? [
          ticket.numero,
          ticket.solicitante,
          ticket.correo,
          ticket.telefono,
          ticket.descripcion,
          ticket.area,
          ticket.asignado,
          ticket.estado,
          ticket.prioridad,
          ticket.fecha,
        ].join(' ')
      : ticket[column]

  return value.toLocaleLowerCase('es-MX').includes(query)
}

export function ManageTicketsPage() {
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [searchColumn, setSearchColumn] = useState<TicketSearchColumn>('all')
  const [filters, setFilters] = useState<TicketColumnFilters>(EMPTY_FILTERS)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  const tickets = useMemo(() => {
    return MOCK_TICKETS.filter((ticket) => {
      if (!matchesSearch(ticket, searchColumn, searchText)) return false
      if (filters.estado && ticket.estado !== filters.estado) return false
      if (filters.prioridad && ticket.prioridad !== filters.prioridad) return false
      if (
        filters.area.trim() &&
        !ticket.area
          .toLocaleLowerCase('es-MX')
          .includes(filters.area.trim().toLocaleLowerCase('es-MX'))
      ) {
        return false
      }
      if (
        filters.asignado.trim() &&
        !ticket.asignado
          .toLocaleLowerCase('es-MX')
          .includes(filters.asignado.trim().toLocaleLowerCase('es-MX'))
      ) {
        return false
      }
      return true
    })
  }, [filters, searchColumn, searchText])

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white">
      <TicketsSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((current) => !current)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TicketsHeader />
        <main className="flex min-h-0 w-full flex-1 flex-col overflow-hidden pt-2 pr-6 pb-4 pl-6">
          <TicketsToolbar
            searchText={searchText}
            searchColumn={searchColumn}
            filters={filters}
            columnVisibility={columnVisibility}
            onSearchText={(value) => setSearchText(sanitizeBusqueda(value))}
            onSearchColumn={setSearchColumn}
            onFilters={(next) =>
              setFilters({
                estado: next.estado,
                prioridad: next.prioridad,
                area: sanitizeBusqueda(next.area),
                asignado: sanitizeBusqueda(next.asignado),
              })
            }
            onClearFilters={() => {
              setSearchText('')
              setSearchColumn('all')
              setFilters(EMPTY_FILTERS)
            }}
            onToggleColumn={(id) =>
              setColumnVisibility((current) => ({
                ...current,
                [id]: current[id] === false,
              }))
            }
            onResetColumns={() => setColumnVisibility({})}
            onCreate={() => {
              void navigate('/')
            }}
          />
          <div className="mt-3 flex min-h-0 flex-1 flex-col">
            <TicketsDataTable
              data={tickets}
              columnVisibility={columnVisibility}
              onColumnVisibilityChange={setColumnVisibility}
            />
          </div>
        </main>
      </div>
    </div>
  )
}
