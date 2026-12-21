import { getApiErrorMessage } from './getApiErrorMessage'

export function getQueryErrorMessage(
  error: unknown,
  fallback: string,
): string | undefined {
  if (!error) return undefined
  return getApiErrorMessage(
    error,
    error instanceof Error ? error.message : fallback,
  )
}
