import { createColumnHelper } from '@tanstack/react-table'
import type { GestionTicketRow } from '../types/types'
import { StatusBadge } from './StatusBadge'
import { TicketActions } from './TicketActions'

export type { GestionTicketRow }

const columnHelper = createColumnHelper<GestionTicketRow>()

const textCell = (value: string) => (
  <span className="block max-w-full truncate text-gray-500">{value}</span>
)

export const TICKET_COLUMN_OPTIONS = [
  { id: 'estado', label: 'Estado' },
  { id: 'fecha', label: 'Fecha' },
  { id: 'nombre', label: 'Nombre' },
  { id: 'tecnicoAsignado', label: 'Técnico asignado' },
  { id: 'tipo', label: 'Tipo' },
  { id: 'descripcion', label: 'Descripción' },
  { id: 'acciones', label: 'Acciones' },
] as const

export const ticketColumns = [
  columnHelper.accessor('estado', {
    id: 'estado',
    header: 'Estado',
    size: 170,
    cell: (info) => <StatusBadge status={info.getValue()} />,
  }),
  columnHelper.accessor('fecha', {
    id: 'fecha',
    header: 'Fecha',
    size: 150,
    cell: (info) => textCell(info.getValue()),
  }),
  columnHelper.accessor('nombre', {
    id: 'nombre',
    header: 'Nombre',
    size: 200,
    cell: (info) => (
      <span className="block max-w-full truncate font-medium text-gray-500">
        {info.getValue()}
      </span>
    ),
  }),
  columnHelper.accessor('tecnicoAsignado', {
    id: 'tecnicoAsignado',
    header: 'Técnico asignado',
    size: 210,
    cell: (info) => textCell(info.getValue()?.trim() || '-'),
  }),
  columnHelper.accessor('tipo', {
    id: 'tipo',
    header: 'Tipo',
    size: 160,
    cell: (info) => textCell(info.getValue()),
  }),
  columnHelper.accessor('descripcion', {
    id: 'descripcion',
    header: 'Descripción',
    size: 420,
    cell: (info) => textCell(info.getValue()),
  }),
  columnHelper.display({
    id: 'acciones',
    header: 'Acciones',
    size: 160,
    enableSorting: false,
    cell: (info) => <TicketActions id={info.row.original.id} />,
  }),
]
