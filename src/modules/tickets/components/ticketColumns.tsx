import { createColumnHelper } from '@tanstack/react-table'
import type { ManagedTicket } from '../types/types'
import { StatusBadge } from './StatusBadge'

const columnHelper = createColumnHelper<ManagedTicket>()

const textCell = (value: string) => (
  <span className="block max-w-full truncate text-gray-500">{value}</span>
)

export const TICKET_COLUMN_OPTIONS = [
  { id: 'estado', label: 'Estado' },
  { id: 'numero', label: 'N° Ticket' },
  { id: 'solicitante', label: 'Solicitante' },
  { id: 'correo', label: 'Correo' },
  { id: 'telefono', label: 'Teléfono' },
  { id: 'fecha', label: 'Fecha' },
  { id: 'prioridad', label: 'Prioridad' },
  { id: 'area', label: 'Área' },
  { id: 'descripcion', label: 'Descripción' },
  { id: 'asignado', label: 'Asignado' },
] as const

export const ticketColumns = [
  columnHelper.accessor('estado', {
    id: 'estado',
    header: 'Estado',
    size: 160,
    cell: (info) => <StatusBadge status={info.getValue()} />,
  }),
  columnHelper.accessor('numero', {
    id: 'numero',
    header: 'N° Ticket',
    size: 150,
    cell: (info) => textCell(info.getValue()),
  }),
  columnHelper.accessor('solicitante', {
    id: 'solicitante',
    header: 'Solicitante',
    size: 190,
    cell: (info) => (
      <span className="block max-w-full truncate font-medium text-gray-500">
        {info.getValue()}
      </span>
    ),
  }),
  columnHelper.accessor('correo', {
    id: 'correo',
    header: 'Correo',
    size: 230,
    cell: (info) => textCell(info.getValue()),
  }),
  columnHelper.accessor('telefono', {
    id: 'telefono',
    header: 'Teléfono',
    size: 160,
    cell: (info) => textCell(info.getValue() || '-'),
  }),
  columnHelper.accessor('fecha', {
    id: 'fecha',
    header: 'Fecha',
    size: 140,
    cell: (info) => textCell(info.getValue()),
  }),
  columnHelper.accessor('prioridad', {
    id: 'prioridad',
    header: 'Prioridad',
    size: 140,
    cell: (info) => textCell(info.getValue()),
  }),
  columnHelper.accessor('area', {
    id: 'area',
    header: 'Área',
    size: 170,
    cell: (info) => textCell(info.getValue()),
  }),
  columnHelper.accessor('descripcion', {
    id: 'descripcion',
    header: 'Descripción',
    size: 320,
    cell: (info) => textCell(info.getValue()),
  }),
  columnHelper.accessor('asignado', {
    id: 'asignado',
    header: 'Asignado',
    size: 180,
    cell: (info) => textCell(info.getValue()),
  }),
]
