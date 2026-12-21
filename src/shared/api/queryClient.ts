import { QueryClient } from '@tanstack/react-query'
import { getApiErrorStatus } from './getApiErrorMessage'

function shouldRetryQuery(failureCount: number, error: unknown) {
  if (failureCount >= 2) return false

  const status = getApiErrorStatus(error)
  if (status === undefined) return true
  if (status === 408 || status === 429) return true
  if (status >= 400 && status < 500) return false
  return true
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: shouldRetryQuery,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: false,
    },
  },
})

export function clearApiCache() {
  queryClient.clear()
}
