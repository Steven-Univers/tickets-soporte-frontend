import { useMemo, useState } from 'react'
import { DataTable } from '@/shared'
import { CreateUserModal } from '../components/CreateUserModal'
import { UserDetailModal } from '../components/UserDetailModal'
import { createUserColumns } from '../components/userColumns'
import { UsersToolbar } from '../components/UsersToolbar'
import type { ManagedUser, UserColumnFilters, UserSearchColumn } from '../types/types'
import { useEnsureUsersData, useManagedUsers } from '../usersQueries'
import { filterUsers } from '../utils/filterUsers'
import { sanitizeBusqueda } from '../utils/sanitize'

const EMPTY_FILTERS: UserColumnFilters = {
  estatus: [],
  rol: [],
  fecha: [],
  fechaDesde: '',
  fechaHasta: '',
}

export function ManageUsersPage() {
  const users = useManagedUsers()
  const { loading, error } = useEnsureUsersData()
  const [searchText, setSearchText] = useState('')
  const [searchColumn, setSearchColumn] = useState<UserSearchColumn>('all')
  const [filters, setFilters] = useState<UserColumnFilters>(EMPTY_FILTERS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const filtered = useMemo(
    () =>
      filterUsers({
        users,
        searchText,
        searchColumn,
        filters,
      }),
    [filters, searchColumn, searchText, users],
  )

  const columns = useMemo(
    () => createUserColumns((user: ManagedUser) => setSelectedId(user.id)),
    [],
  )

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <main className="flex min-h-0 w-full flex-1 flex-col overflow-hidden pt-2 pr-6 pb-4 pl-6">
        <UsersToolbar
          searchText={searchText}
          searchColumn={searchColumn}
          filters={filters}
          columnOptions={filtered.columnOptions}
          emptyFilters={EMPTY_FILTERS}
          onSearchText={(value) => setSearchText(sanitizeBusqueda(value))}
          onSearchColumn={setSearchColumn}
          onFilters={setFilters}
          onClearFilters={() => {
            setSearchText('')
            setSearchColumn('all')
            setFilters(EMPTY_FILTERS)
          }}
          onCreate={() => setCreateOpen(true)}
        />
        {error && users.length === 0 && !loading ? (
          <p className="mt-6 text-center text-sm text-gray-500">
            No se pudieron cargar los usuarios.
          </p>
        ) : (
          <div className="mt-3 flex min-h-0 flex-1 flex-col">
            <DataTable
              data={filtered.rows}
              columns={columns}
              isLoading={loading && users.length === 0}
            />
          </div>
        )}
      </main>

      {selectedId ? (
        <UserDetailModal userId={selectedId} onClose={() => setSelectedId(null)} />
      ) : null}

      {createOpen ? (
        <CreateUserModal onClose={() => setCreateOpen(false)} />
      ) : null}
    </div>
  )
}
