import { createColumnHelper } from '@tanstack/react-table'
import type { GestionTicketRow } from '../types/types'
import { MyTicketActions } from './MyTicketActions'
import { StatusBadge } from './StatusBadge'

const columnHelper = createColumnHelper<GestionTicketRow>()

const textCell = (value: string) => (
  <span className="block max-w-full truncate text-gray-500">{value}</span>
)

export const myTicketColumns = [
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
    size: 110,
    enableSorting: false,
    cell: (info) => <MyTicketActions id={info.row.original.id} />,
  }),
]
