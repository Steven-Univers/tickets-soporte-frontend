import { TableToolbar, type ToolbarFilterField } from '@/shared'
import type { TicketColumnFilters, TicketSearchColumn } from '../types/types'
import { GESTION_ESTADO_TONE, isGestionEstado } from '../utils/gestionEstadoTone'

const SEARCH_COLUMNS: Array<{ value: TicketSearchColumn; label: string }> = [
  { value: 'all', label: 'Todo' },
  { value: 'nombre', label: 'Nombre' },
]

const FILTER_FIELDS: ToolbarFilterField[] = [
  { value: 'tipo', label: 'Tipo' },
  { value: 'fecha', label: 'Fecha' },
  { value: 'estado', label: 'Estado' },
  { value: 'rangoFecha', label: 'Rangos de fecha', kind: 'dateRange' },
]

const EMPTY_FILTERS: TicketColumnFilters = {
  fecha: [],
  tipo: [],
  estado: [],
  fechaDesde: '',
  fechaHasta: '',
}

export type { ToolbarFilterField }

type TicketsToolbarProps<
  TFilters extends object,
  TSearch extends string,
> = {
  searchText?: string
  searchColumn?: TSearch
  filters: TFilters
  columnOptions: Record<string, string[]>
  onSearchText?: (value: string) => void
  onSearchColumn?: (value: TSearch) => void
  onFilters: (filters: TFilters) => void
  onClearFilters: () => void
  searchColumns?: Array<{ value: TSearch; label: string }>
  filterFields?: ToolbarFilterField[]
  emptyFilters?: TFilters
  showSearch?: boolean
}

export function TicketsToolbar<
  TFilters extends object = TicketColumnFilters,
  TSearch extends string = TicketSearchColumn,
>({
  searchText = '',
  searchColumn,
  filters,
  columnOptions,
  onSearchText,
  onSearchColumn,
  onFilters,
  onClearFilters,
  searchColumns = SEARCH_COLUMNS as Array<{ value: TSearch; label: string }>,
  filterFields = FILTER_FIELDS,
  emptyFilters = EMPTY_FILTERS as TFilters,
  showSearch = true,
}: TicketsToolbarProps<TFilters, TSearch>) {
  return (
    <TableToolbar
      searchText={searchText}
      searchColumn={
        searchColumn ?? searchColumns[0]?.value ?? SEARCH_COLUMNS[0].value
      }
      filters={filters}
      columnOptions={columnOptions}
      searchColumns={searchColumns}
      filterFields={filterFields}
      emptyFilters={emptyFilters}
      onSearchText={onSearchText ?? (() => undefined)}
      onSearchColumn={onSearchColumn ?? (() => undefined)}
      onFilters={onFilters}
      onClearFilters={onClearFilters}
      showSearch={showSearch}
      optionTone={(field, option) =>
        field === 'estado' && isGestionEstado(option)
          ? GESTION_ESTADO_TONE[option]
          : null
      }
    />
  )
}
