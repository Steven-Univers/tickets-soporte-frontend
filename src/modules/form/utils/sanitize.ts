export const CORREO_MAX = 254

/** Solo letras (cualquier idioma) y espacios. */
export function sanitizeNombre(value: string): string {
  return value.replace(/[^\p{L}\s]/gu, '').replace(/\s{2,}/g, ' ')
}

/** Correo sin espacios, controles ni caracteres fuera de una dirección. */
export function sanitizeCorreo(value: string): string {
  return value
    .replace(/\s/g, '')
    .replace(/[^a-zA-Z0-9.@_+%-]/g, '')
    .slice(0, CORREO_MAX)
}

export function isValidCorreo(value: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)
}

/** Valor listo para enviar al backend. */
export function toBackendNombre(value: string): string {
  return sanitizeNombre(value).trim().toUpperCase()
}

/**
 * Limpia HTML/scripts y patrones típicos de inyección.
 * No sustituye validación/parametrización en el backend.
 */
export function sanitizeDescripcion(value: string): string {
  return (
    value
      // Controles (deja \n y \t)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '') // eslint-disable-line no-control-regex
      // Tags HTML / XML
      .replace(/<\/?[a-zA-Z][^>]*>/g, '')
      // Event handlers y protocolos peligrosos
      .replace(/\bon\w+\s*=/gi, '')
      .replace(/javascript\s*:/gi, '')
      .replace(/vbscript\s*:/gi, '')
      .replace(/data\s*:/gi, '')
      // Comentarios y terminadores SQL frecuentes
      .replace(/\/\*[\s\S]*?\*\//g, ' ')
      .replace(/--+/g, ' ')
      .replace(/\b(union\s+select|drop\s+table|insert\s+into|delete\s+from|update\s+\w+\s+set|exec\s*\(|execute\s+)/gi, ' ')
      // Entidades / restos de markup
      .replace(/[<>]/g, '')
  )
}

export function todayIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
