import { useMemo } from 'react'
import { useWorkerTask } from '@/shared/workers/useWorkerTask'
import type { ClienteRetro, ManagedTicket, TicketBitacora } from '../types/types'
import type {
  RetroColumnFilters,
  RetroSearchColumn,
  TicketColumnFilters,
  TicketSearchColumn,
} from '../types/types'
import {
  buildDashboardStats,
  type DashboardStats,
} from '../utils/dashboardStats'
import {
  bitacoraListKey,
  filterGestionTickets,
  filterRetroRows,
  ticketListKey,
  type RetroFilterResult,
  type TicketFilterResult,
} from '../utils/filterTickets'

function createDashboardWorker() {
  return new Worker(
    new URL('../workers/dashboardStats.worker.ts', import.meta.url),
    { type: 'module' },
  )
}

function createFilterWorker() {
  return new Worker(new URL('../workers/filterTickets.worker.ts', import.meta.url), {
    type: 'module',
  })
}

const EMPTY_FILTER: TicketFilterResult = {
  rows: [],
  columnOptions: { fecha: [], tipo: [], estado: [] },
}

const EMPTY_RETRO_FILTER: RetroFilterResult = {
  rows: [],
  columnOptions: { fecha: [], tecnico: [] },
}

export function useDashboardStats(
  tickets: ManagedTicket[],
  bitacoras: Record<string, TicketBitacora>,
) {
  const input = useMemo(() => ({ tickets, bitacoras }), [bitacoras, tickets])
  const cacheKey = `${ticketListKey(tickets)}:${bitacoraListKey(bitacoras)}`

  return useWorkerTask<typeof input, DashboardStats>({
    input,
    cacheKey,
    createWorker: createDashboardWorker,
    fallback: (current) => buildDashboardStats(current.tickets, current.bitacoras),
  })
}

export function useFilteredTickets(options: {
  tickets: ManagedTicket[]
  bitacoras: Record<string, TicketBitacora>
  searchText: string
  searchColumn: TicketSearchColumn
  filters: TicketColumnFilters
}) {
  const input = useMemo(
    () => ({
      kind: 'gestion' as const,
      tickets: options.tickets,
      bitacoras: options.bitacoras,
      searchText: options.searchText,
      searchColumn: options.searchColumn,
      filters: options.filters,
    }),
    [
      options.bitacoras,
      options.filters,
      options.searchColumn,
      options.searchText,
      options.tickets,
    ],
  )

  const cacheKey = [
    'gestion',
    ticketListKey(options.tickets),
    bitacoraListKey(options.bitacoras),
    options.searchColumn,
    options.searchText,
    options.filters.fecha.join(','),
    options.filters.tipo.join(','),
    options.filters.estado.join(','),
    options.filters.fechaDesde,
    options.filters.fechaHasta,
  ].join('|')

  const task = useWorkerTask<typeof input, TicketFilterResult>({
    input,
    cacheKey,
    createWorker: createFilterWorker,
    fallback: (current) =>
      filterGestionTickets({
        tickets: current.tickets,
        bitacoras: current.bitacoras,
        searchText: current.searchText,
        searchColumn: current.searchColumn,
        filters: current.filters,
      }),
  })

  return {
    result: task.result ?? EMPTY_FILTER,
    pending: task.pending,
  }
}

export function useFilteredRetros(options: {
  tickets: ManagedTicket[]
  retros: ClienteRetro[]
  searchText: string
  searchColumn: RetroSearchColumn
  filters: RetroColumnFilters
}) {
  const input = useMemo(
    () => ({
      kind: 'retro' as const,
      tickets: options.tickets,
      retros: options.retros,
      searchText: options.searchText,
      searchColumn: options.searchColumn,
      filters: options.filters,
    }),
    [
      options.filters,
      options.retros,
      options.searchColumn,
      options.searchText,
      options.tickets,
    ],
  )

  const cacheKey = [
    'retro',
    ticketListKey(options.tickets),
    options.retros.length,
    options.searchColumn,
    options.searchText,
    options.filters.fecha.join(','),
    options.filters.tecnico.join(','),
    options.filters.fechaDesde,
    options.filters.fechaHasta,
  ].join('|')

  const task = useWorkerTask<typeof input, RetroFilterResult>({
    input,
    cacheKey,
    createWorker: createFilterWorker,
    fallback: (current) =>
      filterRetroRows({
        tickets: current.tickets,
        retros: current.retros,
        searchText: current.searchText,
        searchColumn: current.searchColumn,
        filters: current.filters,
      }),
  })

  return {
    result: task.result ?? EMPTY_RETRO_FILTER,
    pending: task.pending,
  }
}
