import { useMutation, useQueryClient } from '@tanstack/react-query'
import { userQueryKeys } from './queryKeys'
import { createUser, deleteUser } from './services/users'
import type { CreateUserPayload, ManagedUser } from './types/types'

export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => createUser(payload),
    onSuccess: (created) => {
      queryClient.setQueryData<ManagedUser[]>(userQueryKeys.list(), (current) => {
        if (!current) return [created]
        if (current.some((user) => user.id === created.id)) return current
        return [created, ...current]
      })
      queryClient.setQueryData(userQueryKeys.detail(created.id), created)
    },
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => deleteUser(userId),
    onSuccess: (_result, userId) => {
      queryClient.setQueryData<ManagedUser[]>(userQueryKeys.list(), (current) =>
        current?.filter((user) => user.id !== userId),
      )
      queryClient.removeQueries({ queryKey: userQueryKeys.detail(userId) })
    },
  })
}
