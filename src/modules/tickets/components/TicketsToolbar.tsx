import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  Bookmark,
  Bolt,
  ChevronDown,
  Columns3,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import type { TicketColumnFilters, TicketSearchColumn } from '../types/types'
import { TICKET_COLUMN_OPTIONS } from './ticketColumns'

const SEARCH_COLUMNS: Array<{ value: TicketSearchColumn; label: string }> = [
  { value: 'all', label: 'Todo' },
  { value: 'numero', label: 'N° Ticket' },
  { value: 'solicitante', label: 'Solicitante' },
  { value: 'correo', label: 'Correo' },
  { value: 'descripcion', label: 'Descripción' },
  { value: 'area', label: 'Área' },
  { value: 'asignado', label: 'Asignado' },
]

const EMPTY_FILTERS: TicketColumnFilters = {
  estado: '',
  prioridad: '',
  area: '',
  asignado: '',
}

type TicketsToolbarProps = {
  searchText: string
  searchColumn: TicketSearchColumn
  filters: TicketColumnFilters
  columnVisibility: Record<string, boolean>
  onSearchText: (value: string) => void
  onSearchColumn: (value: TicketSearchColumn) => void
  onFilters: (filters: TicketColumnFilters) => void
  onClearFilters: () => void
  onToggleColumn: (id: string) => void
  onResetColumns: () => void
  onCreate: () => void
}

const toolbarButton =
  'flex h-10.5 shrink-0 cursor-pointer items-center gap-2 rounded-2xl border border-gray-200 px-5 text-sm font-medium tracking-wide text-black transition-all duration-200 outline-none select-none hover:border-amber-500 hover:bg-amber-50'

function useOutsideClose(
  open: boolean,
  ref: React.RefObject<HTMLElement | null>,
  close: () => void,
) {
  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('mousedown', onPointer)
    return () => document.removeEventListener('mousedown', onPointer)
  }, [open, ref, close])
}

function Menu({
  open,
  onOpenChange,
  trigger,
  children,
  align = 'start',
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger: ReactNode
  children: ReactNode
  align?: 'start' | 'end'
}) {
  const ref = useRef<HTMLDivElement>(null)
  useOutsideClose(open, ref, () => onOpenChange(false))

  return (
    <div ref={ref} className="relative shrink-0">
      <div onClick={() => onOpenChange(!open)}>{trigger}</div>
      {open ? (
        <div
          className={`absolute top-[calc(100%+6px)] z-50 min-w-40 rounded-xl border border-gray-100 bg-white p-1 shadow-lg ${
            align === 'end' ? 'right-0' : 'left-0'
          }`}
          onClick={(event) => event.stopPropagation()}
        >
          {children}
        </div>
      ) : null}
    </div>
  )
}

export function TicketsToolbar({
  searchText,
  searchColumn,
  filters,
  columnVisibility,
  onSearchText,
  onSearchColumn,
  onFilters,
  onClearFilters,
  onToggleColumn,
  onResetColumns,
  onCreate,
}: TicketsToolbarProps) {
  const searchId = useId()
  const [columnMenu, setColumnMenu] = useState(false)
  const [presetMenu, setPresetMenu] = useState(false)
  const [editMenu, setEditMenu] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const [draft, setDraft] = useState<TicketColumnFilters>(filters)
  const searchRef = useRef<HTMLInputElement>(null)

  const columnLabel =
    SEARCH_COLUMNS.find((column) => column.value === searchColumn)?.label ??
    'Todo'

  const chips: Array<{ id: string; label: string; onRemove: () => void }> = []
  if (searchText.trim()) {
    chips.push({
      id: 'search',
      label: `${columnLabel}: "${searchText.trim()}"`,
      onRemove: () => onSearchText(''),
    })
  }
  if (filters.estado) {
    chips.push({
      id: 'estado',
      label: `Estado: ${filters.estado}`,
      onRemove: () => onFilters({ ...filters, estado: '' }),
    })
  }
  if (filters.prioridad) {
    chips.push({
      id: 'prioridad',
      label: `Prioridad: ${filters.prioridad}`,
      onRemove: () => onFilters({ ...filters, prioridad: '' }),
    })
  }
  if (filters.area.trim()) {
    chips.push({
      id: 'area',
      label: `Área: ${filters.area}`,
      onRemove: () => onFilters({ ...filters, area: '' }),
    })
  }
  if (filters.asignado.trim()) {
    chips.push({
      id: 'asignado',
      label: `Asignado: ${filters.asignado}`,
      onRemove: () => onFilters({ ...filters, asignado: '' }),
    })
  }

  return (
    <>
      <div className="flex w-full flex-wrap items-end gap-3 border-b border-gray-100 bg-white p-4">
        <button type="button" onClick={onCreate} className={toolbarButton}>
          <Plus className="h-4 w-4 text-amber-500" />
          <span>Nuevo</span>
        </button>

        <div className="flex min-w-64 flex-1 flex-col gap-1">
          <span className="ml-1 text-[11px] font-bold text-gray-700">Buscador</span>
          <div className="flex h-10.5 w-full items-center overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xs transition-all duration-200 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500">
            <Menu
              open={columnMenu}
              onOpenChange={setColumnMenu}
              trigger={
                <button
                  type="button"
                  className={`flex h-full cursor-pointer items-center gap-1 rounded-l-2xl bg-gray-50 px-3 text-xs font-semibold text-gray-600 outline-none hover:bg-amber-50 ${
                    searchColumn !== 'all' ? 'bg-amber-50' : ''
                  }`}
                >
                  <span className="max-w-20 truncate">{columnLabel}</span>
                  <ChevronDown className="h-3 w-3 text-gray-500" />
                </button>
              }
            >
              {SEARCH_COLUMNS.map((column) => (
                <button
                  key={column.value}
                  type="button"
                  className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs font-medium text-gray-700 hover:bg-amber-50 hover:text-amber-500"
                  onClick={() => {
                    onSearchColumn(column.value)
                    setColumnMenu(false)
                    searchRef.current?.focus()
                  }}
                >
                  {column.label}
                </button>
              ))}
            </Menu>

            <label htmlFor={searchId} className="flex h-full flex-1 items-center gap-2 px-3">
              <Search className="h-4 w-4 shrink-0 text-gray-400" />
              <input
                id={searchId}
                ref={searchRef}
                type="text"
                value={searchText}
                onChange={(event) => onSearchText(event.target.value)}
                placeholder="Escribe para buscar..."
                maxLength={80}
                className="w-full border-none bg-transparent p-0 text-xs text-gray-800 outline-none placeholder:text-gray-400"
              />
            </label>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setDraft(filters)
            setFilterOpen(true)
          }}
          className="flex h-10.5 shrink-0 cursor-pointer items-center gap-2 rounded-2xl border border-gray-200 px-4 text-xs font-semibold text-gray-800 shadow-2xs transition-all duration-200 outline-none hover:border-amber-500 hover:bg-amber-50"
        >
          <Columns3 className="h-4 w-4 text-gray-600" />
          <span>Por Columna</span>
        </button>

        <div className="flex min-w-56 flex-1 flex-col gap-1">
          <span className="ml-1 text-[11px] font-bold text-gray-700">
            Filtros Activos
          </span>
          <div className="flex min-h-10.5 w-full flex-wrap items-center gap-1.5 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-1.5 shadow-2xs">
            {chips.length === 0 ? (
              <span className="px-2 text-xs font-medium text-gray-400 select-none">
                Sin filtros aplicados
              </span>
            ) : (
              <>
                {chips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={chip.onRemove}
                    className="group flex cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 shadow-2xs transition-all duration-150 hover:border-red-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3 w-3 text-gray-400 group-hover:text-red-500" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Limpiar todo</span>
                </button>
              </>
            )}
          </div>
        </div>

        <Menu
          open={editMenu}
          onOpenChange={setEditMenu}
          align="end"
          trigger={
            <button type="button" className={`${toolbarButton} font-semibold shadow-sm`}>
              <Pencil className="h-4 w-4 text-amber-500" />
              <span>Editar tabla</span>
            </button>
          }
        >
          <p className="px-3 py-2 text-xs font-semibold text-gray-500">Columnas</p>
          {TICKET_COLUMN_OPTIONS.map((column) => (
            <label
              key={column.id}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-amber-50"
            >
              <input
                type="checkbox"
                checked={columnVisibility[column.id] !== false}
                onChange={() => onToggleColumn(column.id)}
                className="accent-amber-500"
              />
              {column.label}
            </label>
          ))}
        </Menu>

        <Menu
          open={presetMenu}
          onOpenChange={setPresetMenu}
          align="end"
          trigger={
            <button type="button" className={toolbarButton}>
              <Bookmark className="h-4 w-4 shrink-0 text-amber-500" />
              <span className="truncate">
                Preset: <strong className="font-semibold">Default</strong>
              </span>
              <ChevronDown className="ml-auto h-4 w-4 text-gray-800" />
            </button>
          }
        >
          <button
            type="button"
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl bg-amber-50/70 px-3.5 py-2.5 text-left text-sm font-semibold text-black hover:bg-amber-50"
            onClick={() => {
              onResetColumns()
              setPresetMenu(false)
            }}
          >
            <Bolt className="h-4 w-4 text-amber-500" />
            Default
          </button>
        </Menu>
      </div>

      {filterOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <form
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
            onSubmit={(event) => {
              event.preventDefault()
              onFilters(draft)
              setFilterOpen(false)
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-800">Por columna</h2>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setFilterOpen(false)}
                className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3">
              <label className="grid gap-1 text-xs font-semibold text-gray-700">
                Estado
                <select
                  value={draft.estado}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, estado: event.target.value }))
                  }
                  className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-medium text-gray-800 outline-none focus:border-amber-500"
                >
                  <option value="">Todos</option>
                  <option value="Abierto">Abierto</option>
                  <option value="En progreso">En progreso</option>
                  <option value="Cerrado">Cerrado</option>
                </select>
              </label>
              <label className="grid gap-1 text-xs font-semibold text-gray-700">
                Prioridad
                <select
                  value={draft.prioridad}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      prioridad: event.target.value,
                    }))
                  }
                  className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-medium text-gray-800 outline-none focus:border-amber-500"
                >
                  <option value="">Todas</option>
                  <option value="Alta">Alta</option>
                  <option value="Media">Media</option>
                  <option value="Baja">Baja</option>
                </select>
              </label>
              <label className="grid gap-1 text-xs font-semibold text-gray-700">
                Área
                <input
                  value={draft.area}
                  maxLength={40}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, area: event.target.value }))
                  }
                  className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-medium text-gray-800 outline-none focus:border-amber-500"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-gray-700">
                Asignado
                <input
                  value={draft.asignado}
                  maxLength={40}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      asignado: event.target.value,
                    }))
                  }
                  className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-medium text-gray-800 outline-none focus:border-amber-500"
                />
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraft(EMPTY_FILTERS)
                  onFilters(EMPTY_FILTERS)
                  setFilterOpen(false)
                }}
                className="h-10 rounded-xl border border-gray-200 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Limpiar
              </button>
              <button
                type="submit"
                className="h-10 rounded-xl bg-amber-500 px-4 text-sm font-semibold text-white hover:bg-amber-600"
              >
                Aplicar
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  )
}
