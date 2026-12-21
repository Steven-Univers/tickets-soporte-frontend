import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, Columns2, RotateCcw, Search, X } from 'lucide-react'
import type {
  TicketColumnFilters,
  TicketFilterField,
  TicketSearchColumn,
} from '../types/types'
import { GESTION_ESTADO_TONE, isGestionEstado } from '../utils/gestionEstadoTone'

const SEARCH_COLUMNS: Array<{ value: TicketSearchColumn; label: string }> = [
  { value: 'all', label: 'Todo' },
  { value: 'nombre', label: 'Nombre' },
]

const FILTER_FIELDS: Array<{ value: TicketFilterField; label: string }> = [
  { value: 'tipo', label: 'Tipo' },
  { value: 'fecha', label: 'Fecha' },
  { value: 'estado', label: 'Estado' },
]

const EMPTY_FILTERS: TicketColumnFilters = {
  fecha: [],
  tipo: [],
  estado: [],
}

type ColumnOptions = Record<TicketFilterField, string[]>

type TicketsToolbarProps = {
  searchText: string
  searchColumn: TicketSearchColumn
  filters: TicketColumnFilters
  columnOptions: ColumnOptions
  onSearchText: (value: string) => void
  onSearchColumn: (value: TicketSearchColumn) => void
  onFilters: (filters: TicketColumnFilters) => void
  onClearFilters: () => void
}

const fieldLabel = 'ml-1 text-sm font-medium text-slate-500'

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
  block = false,
  fill = false,
  menuClassName = '',
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger: ReactNode
  children: ReactNode
  align?: 'start' | 'end'
  block?: boolean
  fill?: boolean
  menuClassName?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  useOutsideClose(open, ref, () => onOpenChange(false))

  return (
    <div ref={ref} className={block ? 'relative w-full' : `relative shrink-0 ${fill ? 'h-full' : ''}`}>
      <div className={fill ? 'h-full' : undefined} onClick={() => onOpenChange(!open)}>
        {trigger}
      </div>
      {open ? (
        <div
          className={`absolute top-[calc(100%+6px)] z-50 rounded-xl border border-gray-100 bg-white p-1 shadow-lg ${
            block
              ? 'right-0 left-0'
              : `min-w-40 ${align === 'end' ? 'right-0' : 'left-0'}`
          } ${menuClassName}`}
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
  columnOptions,
  onSearchText,
  onSearchColumn,
  onFilters,
  onClearFilters,
}: TicketsToolbarProps) {
  const searchId = useId()
  const optionSearchId = useId()
  const [columnMenu, setColumnMenu] = useState(false)
  const [queryFocused, setQueryFocused] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const [fieldMenu, setFieldMenu] = useState(false)
  const [activeField, setActiveField] = useState<TicketFilterField>('tipo')
  const [optionQuery, setOptionQuery] = useState('')
  const [draft, setDraft] = useState<TicketColumnFilters>(filters)
  const searchRef = useRef<HTMLInputElement>(null)

  const columnLabel =
    SEARCH_COLUMNS.find((column) => column.value === searchColumn)?.label ?? 'Todo'
  const activeFieldLabel =
    FILTER_FIELDS.find((field) => field.value === activeField)?.label ?? 'Tipo'

  const visibleOptions = columnOptions[activeField].filter((option) =>
    option.toLocaleLowerCase('es-MX').includes(optionQuery.trim().toLocaleLowerCase('es-MX')),
  )

  const chips: Array<{ id: string; label: string; onRemove: () => void }> = []
  if (searchText.trim()) {
    chips.push({
      id: 'search',
      label: `${columnLabel}: "${searchText.trim()}"`,
      onRemove: () => onSearchText(''),
    })
  }
  for (const field of FILTER_FIELDS) {
    for (const value of filters[field.value]) {
      chips.push({
        id: `${field.value}-${value}`,
        label: `${field.label}: ${value}`,
        onRemove: () =>
          onFilters({
            ...filters,
            [field.value]: filters[field.value].filter((item) => item !== value),
          }),
      })
    }
  }

  function openFilters() {
    setDraft(filters)
    setActiveField('tipo')
    setOptionQuery('')
    setFieldMenu(false)
    setFilterOpen(true)
  }

  function toggleOption(value: string) {
    setDraft((current) => {
      const selected = current[activeField]
      const next = selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value]
      return { ...current, [activeField]: next }
    })
  }

  const searchTriggerClass = `relative z-10 -my-0.5 -ml-0.5 mr-1 flex h-[calc(100%+4px)] cursor-pointer items-center gap-1.5 rounded-l-full rounded-r-2xl border-2 pr-3 pl-4 text-sm font-medium text-slate-800 outline-none transition-colors ${
    columnMenu
      ? 'border-amber-200 bg-amber-50'
      : 'border-transparent hover:border-amber-500 hover:bg-amber-50 focus-visible:border-amber-500 focus-visible:bg-amber-50'
  }`

  return (
    <>
      <div className="relative z-20 flex w-full flex-wrap items-end gap-4 bg-white py-2">
        <button
          type="button"
          onClick={openFilters}
          className="mb-px flex h-11 shrink-0 cursor-pointer items-center gap-2 self-end rounded-full border border-gray-200 bg-white px-5 text-sm font-medium text-slate-800 shadow-2xs transition-all duration-200 outline-none hover:border-amber-500 hover:bg-amber-50"
        >
          <Columns2 className="h-4 w-4 text-slate-600" />
          <span>Por Columna</span>
        </button>

        <div className="flex min-w-72 flex-[1.4] flex-col gap-1.5">
          <span className={fieldLabel}>Buscador</span>
          <div
            className={`flex h-11 w-full items-stretch rounded-full border-2 bg-white shadow-2xs transition-colors ${
              columnMenu
                ? 'border-gray-200'
                : queryFocused
                  ? 'border-amber-500'
                  : 'border-gray-200 focus-within:border-amber-500'
            }`}
          >
            <Menu
              open={columnMenu}
              onOpenChange={setColumnMenu}
              fill
              trigger={
                <button type="button" className={searchTriggerClass}>
                  <span className="max-w-24 truncate">{columnLabel}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                </button>
              }
            >
              {SEARCH_COLUMNS.map((column) => (
                <button
                  key={column.value}
                  type="button"
                  className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-700 hover:bg-amber-50 hover:text-amber-500"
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

            <span className="h-5 w-px shrink-0 self-center bg-gray-200" aria-hidden="true" />

            <label htmlFor={searchId} className="flex h-full min-w-0 flex-1 items-center gap-2 px-3">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                id={searchId}
                ref={searchRef}
                type="text"
                value={searchText}
                onChange={(event) => onSearchText(event.target.value)}
                placeholder="Escribe para buscar..."
                maxLength={80}
                onFocus={() => setQueryFocused(true)}
                onBlur={() => setQueryFocused(false)}
                className="w-full border-none bg-transparent p-0 text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
            </label>
          </div>
        </div>

        <div className="flex min-w-64 flex-1 flex-col gap-1.5">
          <span className={fieldLabel}>Filtros Activos</span>
          <div
            className={`flex w-full gap-2 rounded-full border border-gray-200 bg-white px-3 shadow-2xs ${
              chips.length === 0 ? 'h-11 items-center' : 'items-start py-1.5'
            }`}
          >
            <div
              className={`flex min-w-0 flex-1 gap-1.5 ${
                chips.length === 0
                  ? 'items-center'
                  : 'max-h-[calc(2*1.75rem+0.375rem)] flex-wrap content-start overflow-y-auto'
              }`}
            >
              {chips.length === 0 ? (
                <span className="text-sm font-medium text-slate-400 select-none">
                  Sin filtros aplicados
                </span>
              ) : (
                chips.map((chip) => {
                  const estadoValue = chip.id.startsWith('estado-')
                    ? chip.id.slice('estado-'.length)
                    : ''
                  const estadoTone = isGestionEstado(estadoValue)
                    ? GESTION_ESTADO_TONE[estadoValue]
                    : null

                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={chip.onRemove}
                      className={`group flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-all duration-150 ${
                        estadoTone
                          ? estadoTone.chip
                          : 'border-gray-200 bg-white text-slate-700 hover:border-red-400 hover:bg-red-50 hover:text-red-600'
                      }`}
                    >
                      <span>{chip.label}</span>
                      <X
                        className={`h-3 w-3 ${
                          estadoTone
                            ? 'opacity-70 group-hover:opacity-100'
                            : 'text-slate-400 group-hover:text-red-500'
                        }`}
                      />
                    </button>
                  )
                })
              )}
            </div>
            {chips.length > 0 ? (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 text-xs font-semibold text-red-600 hover:bg-red-100"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Limpiar todo</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {filterOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-4">
          <form
            className="flex max-h-[min(40rem,calc(100dvh-2rem))] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white p-6 shadow-xl"
            onSubmit={(event) => {
              event.preventDefault()
              onFilters(draft)
              setFilterOpen(false)
            }}
          >
            <div className="mb-5 flex shrink-0 items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <Columns2 className="h-5 w-5 text-amber-500" />
                Filtrar por Columna Específica
              </h2>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setFilterOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid min-h-0 flex-1 gap-4">
              <div className="grid gap-2">
                <span className="text-sm font-semibold text-slate-800">Selecciona Columna</span>
                <Menu
                  open={fieldMenu}
                  onOpenChange={setFieldMenu}
                  block
                  trigger={
                    <button
                      type="button"
                      className={`flex h-12 w-full cursor-pointer items-center justify-between rounded-2xl border px-4 text-sm font-medium text-slate-800 outline-none transition-colors ${
                        fieldMenu
                          ? 'border-amber-500 bg-amber-50'
                          : 'border-gray-200 bg-white hover:border-amber-500 hover:bg-amber-50'
                      }`}
                    >
                      <span>{activeFieldLabel}</span>
                      <ChevronDown className="h-4 w-4 text-slate-600" />
                    </button>
                  }
                >
                  {FILTER_FIELDS.map((field) => (
                    <button
                      key={field.value}
                      type="button"
                      className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-700 hover:bg-amber-50 hover:text-amber-500"
                      onClick={() => {
                        setActiveField(field.value)
                        setOptionQuery('')
                        setFieldMenu(false)
                      }}
                    >
                      {field.label}
                    </button>
                  ))}
                </Menu>
              </div>

              <label className="grid gap-2 text-sm font-semibold text-slate-800" htmlFor={optionSearchId}>
                Valor a filtrar / Buscar
                <span className="flex h-11 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 font-normal">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    id={optionSearchId}
                    type="text"
                    value={optionQuery}
                    onChange={(event) => setOptionQuery(event.target.value)}
                    placeholder="Escribe para buscar entre opciones..."
                    className="w-full border-none bg-transparent p-0 text-sm font-normal text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </span>
              </label>

              <div className="grid min-h-0 gap-2">
                <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                  Opciones disponibles ({visibleOptions.length})
                </p>
                <div className="flex max-h-44 min-h-24 flex-wrap content-start gap-2 overflow-y-auto overscroll-contain rounded-2xl border border-gray-200 bg-slate-50/70 p-3">
                  {visibleOptions.length === 0 ? (
                    <p className="w-full py-5 text-center text-sm text-slate-400">
                      No se encontraron coincidentes
                    </p>
                  ) : (
                    visibleOptions.map((option) => {
                      const selected = draft[activeField].includes(option)
                      const estadoTone =
                        activeField === 'estado' && isGestionEstado(option)
                          ? GESTION_ESTADO_TONE[option]
                          : null
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleOption(option)}
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                            selected
                              ? estadoTone
                                ? estadoTone.optionSelected
                                : 'border-amber-500 bg-amber-500 text-white'
                              : estadoTone
                                ? estadoTone.option
                                : 'border-gray-200 bg-white text-slate-700 hover:border-amber-300'
                          }`}
                        >
                          {option}
                        </button>
                      )
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex shrink-0 items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setDraft(EMPTY_FILTERS)
                  setOptionQuery('')
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-600"
              >
                <RotateCcw className="h-4 w-4" />
                Borrar Filtros
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  className="h-10 cursor-pointer rounded-xl bg-rose-100 px-5 text-sm font-semibold text-rose-500 hover:bg-rose-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-10 cursor-pointer rounded-xl bg-emerald-200 px-5 text-sm font-semibold text-emerald-700 hover:bg-emerald-300"
                >
                  Aplicar
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}
    </>
  )
}
