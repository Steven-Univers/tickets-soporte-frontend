import { Plus } from 'lucide-react'
import { TableToolbar, type ToolbarFilterField } from '@/shared'
import type { UserColumnFilters, UserSearchColumn } from '../types/types'
import { isUserStatus, USER_STATUS_TONE } from '../utils/userStatusTone'

const SEARCH_COLUMNS: Array<{ value: UserSearchColumn; label: string }> = [
  { value: 'all', label: 'Todo' },
  { value: 'nombre', label: 'Nombre' },
  { value: 'rol', label: 'Rol' },
  { value: 'fecha', label: 'Fecha' },
  { value: 'correo', label: 'Correo' },
]

const FILTER_FIELDS: ToolbarFilterField[] = [
  { value: 'estatus', label: 'Estatus' },
  { value: 'rol', label: 'Rol' },
  { value: 'fecha', label: 'Fecha' },
  { value: 'rangoFecha', label: 'Rangos de fecha', kind: 'dateRange' },
]

type UsersToolbarProps = {
  searchText: string
  searchColumn: UserSearchColumn
  filters: UserColumnFilters
  columnOptions: Record<string, string[]>
  emptyFilters: UserColumnFilters
  onSearchText: (value: string) => void
  onSearchColumn: (value: UserSearchColumn) => void
  onFilters: (filters: UserColumnFilters) => void
  onClearFilters: () => void
  onCreate: () => void
}

export function UsersToolbar({
  searchText,
  searchColumn,
  filters,
  columnOptions,
  emptyFilters,
  onSearchText,
  onSearchColumn,
  onFilters,
  onClearFilters,
  onCreate,
}: UsersToolbarProps) {
  return (
    <TableToolbar
      searchText={searchText}
      searchColumn={searchColumn}
      filters={filters}
      columnOptions={columnOptions}
      searchColumns={SEARCH_COLUMNS}
      filterFields={FILTER_FIELDS}
      emptyFilters={emptyFilters}
      onSearchText={onSearchText}
      onSearchColumn={onSearchColumn}
      onFilters={onFilters}
      onClearFilters={onClearFilters}
      filterButtonAfterSearch
      optionTone={(field, option) =>
        field === 'estatus' && isUserStatus(option) ? USER_STATUS_TONE[option] : null
      }
      action={
        <button
          type="button"
          onClick={onCreate}
          className="flex h-11 cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-medium text-slate-800 shadow-2xs transition-all duration-200 outline-none hover:border-amber-500 hover:bg-amber-50"
        >
          <Plus className="h-4 w-4 text-amber-500" strokeWidth={2.25} />
          Nuevo
        </button>
      }
    />
  )
}
