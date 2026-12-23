import { queryOptions, useQuery } from '@tanstack/react-query'
import { getQueryErrorMessage } from '@/shared'
import { userQueryKeys } from './queryKeys'
import { getUser, listUsers } from './services/users'
import type { ManagedUser } from './types/types'

const EMPTY_USERS: ManagedUser[] = []

export const usersListQuery = queryOptions({
  queryKey: userQueryKeys.list(),
  queryFn: listUsers,
})

export function userDetailQuery(userId: string) {
  return queryOptions({
    queryKey: userQueryKeys.detail(userId),
    queryFn: () => getUser(userId),
  })
}

export function useUsersQuery(enabled = true) {
  return useQuery({
    ...usersListQuery,
    enabled,
  })
}

export function useManagedUsers() {
  const query = useUsersQuery()
  return query.data ?? EMPTY_USERS
}

export function useManagedUser(userId: string | undefined) {
  const list = useManagedUsers()
  const fromList = userId ? list.find((user) => user.id === userId) : undefined
  const detailQuery = useQuery({
    ...userDetailQuery(userId ?? ''),
    enabled: Boolean(userId) && !fromList,
  })

  return {
    user: fromList ?? detailQuery.data,
    loading: Boolean(userId) && !fromList && detailQuery.isLoading,
    error: getQueryErrorMessage(
      detailQuery.error,
      'No se pudo cargar el usuario',
    ),
  }
}

export function useEnsureUsersData() {
  const query = useUsersQuery()
  return {
    loading: query.isLoading,
    error: getQueryErrorMessage(query.error, 'No se pudieron cargar los usuarios'),
  }
}
