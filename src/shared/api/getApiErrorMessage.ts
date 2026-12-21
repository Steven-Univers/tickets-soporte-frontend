import axios from 'axios'

type ApiErrorBody = {
  message?: unknown
}

function firstMessage(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return trimmed || undefined
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const message = firstMessage(item)
      if (message) return message
    }
  }
  return undefined
}

export function getApiErrorStatus(error: unknown): number | undefined {
  if (!axios.isAxiosError(error)) return undefined
  return error.response?.status
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback

  if (!error.response) {
    return 'No se pudo conectar con el servidor'
  }

  if (error.response.status === 429) {
    return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
  }

  const data = error.response.data as ApiErrorBody | undefined
  return firstMessage(data?.message) ?? fallback
}
