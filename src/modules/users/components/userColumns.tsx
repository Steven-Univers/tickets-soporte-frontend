import { createColumnHelper } from '@tanstack/react-table'
import type { ManagedUser } from '../types/types'
import { displayRole } from '../utils/display'
import { UserActions } from './UserActions'
import { UserStatusBadge } from './UserStatusBadge'

const columnHelper = createColumnHelper<ManagedUser>()

const textCell = (value: string) => (
  <span className="block max-w-full truncate text-gray-500">{value}</span>
)

export function createUserColumns(onView: (user: ManagedUser) => void) {
  return [
    columnHelper.accessor('estatus', {
      id: 'estatus',
      header: 'Estatus',
      size: 150,
      cell: (info) => <UserStatusBadge status={info.getValue()} />,
    }),
    columnHelper.accessor('nombre', {
      id: 'nombre',
      header: 'Nombre',
      size: 220,
      cell: (info) => (
        <span className="block max-w-full truncate font-medium text-gray-500">
          {info.getValue()}
        </span>
      ),
    }),
    columnHelper.accessor('correo', {
      id: 'correo',
      header: 'Correo',
      size: 260,
      cell: (info) => textCell(info.getValue()),
    }),
    columnHelper.accessor('rol', {
      id: 'rol',
      header: 'Rol',
      size: 160,
      cell: (info) => textCell(displayRole(info.getValue())),
    }),
    columnHelper.accessor('fechaCreacion', {
      id: 'fechaCreacion',
      header: 'Fecha de creación',
      size: 180,
      cell: (info) => textCell(info.getValue()),
    }),
    columnHelper.display({
      id: 'acciones',
      header: 'Acciones',
      size: 140,
      enableSorting: false,
      cell: (info) => (
        <UserActions
          id={info.row.original.id}
          nombre={info.row.original.nombre}
          onView={() => onView(info.row.original)}
        />
      ),
    }),
  ]
}
