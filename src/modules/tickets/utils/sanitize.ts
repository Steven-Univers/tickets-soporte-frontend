const CONTROL_CHARS = /[\u0000-\u001F\u007F<>]/g // eslint-disable-line no-control-regex
const BITACORA_CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g // eslint-disable-line no-control-regex

export const BITACORA_DESCRIPCION_MAX = 2500
export const ENCUESTA_COMENTARIO_TECNICO_MAX = 500
export const ENCUESTA_COMENTARIO_CLIENTE_MAX = 2000

export function sanitizeBusqueda(value: string): string {
  return value.replace(CONTROL_CHARS, '').slice(0, 80)
}

/**
 * Misma limpieza que la descripción del problema en el formulario.
 * No sustituye validación/parametrización en el backend.
 */
export function sanitizeBitacoraDescripcion(value: string): string {
  return value
    .replace(BITACORA_CONTROL_CHARS, '')
    .replace(/<\/?[a-zA-Z][^>]*>/g, '')
    .replace(/\bon\w+\s*=/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/vbscript\s*:/gi, '')
    .replace(/data\s*:/gi, '')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--+/g, ' ')
    .replace(
      /\b(union\s+select|drop\s+table|insert\s+into|delete\s+from|update\s+\w+\s+set|exec\s*\(|execute\s+)/gi,
      ' ',
    )
    .replace(/[<>]/g, '')
    .slice(0, BITACORA_DESCRIPCION_MAX)
}

export function sanitizeEncuestaComentario(
  value: string,
  max: number,
): string {
  return sanitizeBitacoraDescripcion(value).slice(0, max)
}

/** Token hexadecimal de 32 bytes que llega en el enlace de la encuesta. */
export function sanitizeEncuestaToken(value: string): string {
  const token = value.trim().toLowerCase()
  return /^[a-f0-9]{64}$/.test(token) ? token : ''
}
