import { useEffect, useRef, useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Skeleton } from '@/shared'
import { defaultPageSizeMode, type PageSizeOption } from '../utils/pageSize'
import { PageSizeDropdown } from './PageSizeDropdown'

type TicketsDataTableProps<TData> = {
  data: TData[]
  // Cada columna tipa su propio valor (texto, estado o acciones).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- unión de accessors
  columns: ColumnDef<TData, any>[]
  columnVisibility?: VisibilityState
  onColumnVisibilityChange?: (visibility: VisibilityState) => void
  isLoading?: boolean
}

const ROW_HEIGHT = 57
const SKELETON_ROWS = 8

export function TicketsDataTable<TData>({
  data,
  columns,
  columnVisibility: columnVisibilityProp,
  onColumnVisibilityChange,
  isLoading = false,
}: TicketsDataTableProps<TData>) {
  const [columnVisibilityState, setColumnVisibilityState] = useState<VisibilityState>({})
  const columnVisibility = columnVisibilityProp ?? columnVisibilityState
  const setColumnVisibility = onColumnVisibilityChange ?? setColumnVisibilityState
  const [sorting, setSorting] = useState<SortingState>([])
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSizeMode, setPageSizeMode] = useState<PageSizeOption['id']>(() =>
    defaultPageSizeMode(data.length),
  )
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setPageSizeMode((current) => {
      if (current === 'all') return 'all'
      return data.length > current ? current : defaultPageSizeMode(data.length)
    })
    setPageIndex(0)
  }, [data])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [pageIndex, pageSizeMode])

  const pageSize = pageSizeMode === 'all' ? Math.max(data.length, 1) : pageSizeMode

  // TanStack Table expone APIs que el React Compiler no puede memoizar.
  // eslint-disable-next-line react-hooks/incompatible-library -- useReactTable
  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      pagination: { pageIndex, pageSize },
    },
    onSortingChange: setSorting,
    onPaginationChange: (updater) => {
      const next =
        typeof updater === 'function'
          ? updater({ pageIndex, pageSize })
          : updater
      setPageIndex(next.pageIndex)
    },
    onColumnVisibilityChange: (updater) => {
      const next =
        typeof updater === 'function' ? updater(columnVisibility) : updater
      setColumnVisibility(next)
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    defaultColumn: {
      minSize: 110,
      size: 170,
    },
  })

  const rows = table.getRowModel().rows
  const rowVirtualizer = useVirtualizer({
    count: isLoading ? 0 : rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
  })

  const totalRows = data.length
  const currentPage = table.getState().pagination.pageIndex + 1
  const totalPages = Math.max(table.getPageCount(), 1)
  const headers = table.getHeaderGroups()[0]?.headers ?? []
  const pages = pageList(currentPage, totalPages)
  const virtualRows = rowVirtualizer.getVirtualItems()
  const paddingTop = virtualRows[0]?.start ?? 0
  const paddingBottom =
    virtualRows.length > 0
      ? rowVirtualizer.getTotalSize() - (virtualRows.at(-1)?.end ?? 0)
      : 0
  const columnCount = headers.length || 1

  return (
    <div
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_10px_30px_rgba(28,25,23,0.08)]"
      aria-busy={isLoading}
    >
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto">
        <table className="w-max min-w-full border-collapse text-left">
          <thead>
            <tr>
              {headers.map((header) => (
                <th
                  key={header.id}
                  style={{ width: header.getSize() }}
                  className="sticky top-0 z-10 bg-amber-400 px-6 py-4 text-base font-semibold tracking-wide text-black select-none"
                >
                  {header.isPlaceholder ? null : (
                    <button
                      type="button"
                      className="block max-w-full truncate text-left"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white">
            {isLoading ? (
              Array.from({ length: SKELETON_ROWS }, (_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`}>
                  {Array.from({ length: columnCount }, (_, cellIndex) => (
                    <td
                      key={`skeleton-${rowIndex}-${cellIndex}`}
                      className="border-b border-gray-200 px-6 py-4"
                    >
                      <Skeleton className="h-4 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columnCount}
                  className="py-10 text-center text-sm text-gray-400"
                >
                  No se encontraron resultados.
                </td>
              </tr>
            ) : (
              <>
                {paddingTop > 0 ? (
                  <tr>
                    <td colSpan={columnCount} style={{ height: paddingTop, padding: 0, border: 0 }} />
                  </tr>
                ) : null}
                {virtualRows.map((virtualRow) => {
                  const row = rows[virtualRow.index]
                  if (!row) return null
                  return (
                    <tr
                      key={row.id}
                      data-index={virtualRow.index}
                      ref={rowVirtualizer.measureElement}
                      className="transition-colors duration-150 hover:bg-gray-50/70"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          style={{ width: cell.column.getSize() }}
                          className="max-w-0 border-b border-gray-200 px-6 py-4 align-middle text-sm font-normal text-gray-700"
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  )
                })}
                {paddingBottom > 0 ? (
                  <tr>
                    <td
                      colSpan={columnCount}
                      style={{ height: paddingBottom, padding: 0, border: 0 }}
                    />
                  </tr>
                ) : null}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Registros por página:</span>
          <PageSizeDropdown
            totalRows={totalRows}
            mode={pageSizeMode}
            onChange={(next) => {
              setPageSizeMode(next)
              setPageIndex(0)
            }}
          />
        </div>
        <div className="flex-1 text-center text-sm text-gray-600">
          Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Anterior"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="rounded-full border border-gray-200 bg-white p-2 transition-colors hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4 text-gray-700" />
          </button>
          {pages.map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => table.setPageIndex(page - 1)}
              className={`h-9 min-w-9 rounded-full border px-2 text-sm font-medium transition-colors ${
                page === currentPage
                  ? 'border-amber-500 bg-amber-500 text-white'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-amber-50'
              }`}
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            aria-label="Siguiente"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="rounded-full border border-gray-200 bg-white p-2 transition-colors hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronRight className="h-4 w-4 text-gray-700" />
          </button>
        </div>
      </div>
    </div>
  )
}

function pageList(current: number, total: number) {
  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }
  const start = Math.max(1, Math.min(current - 2, total - 4))
  return Array.from({ length: 5 }, (_, index) => start + index)
}
