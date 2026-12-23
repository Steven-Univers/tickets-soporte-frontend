const CONTROL_AND_INVISIBLE =
  /[\u0000-\u001F\u007F\u200B-\u200D\uFEFF\u202A-\u202E\u2066-\u2069]/g // eslint-disable-line no-control-regex

export const NOMBRE_MAX = 150
export const CORREO_MAX = 254
export const CONTRASENA_MIN = 6
export const CONTRASENA_MAX = 128
export const CREATE_CONTRASENA_MIN = 8
export const BUSQUEDA_MAX = 80

function isDisallowed(code: number) {
  return (
    code <= 0x1f ||
    code === 0x7f ||
    (code >= 0x200b && code <= 0x200d) ||
    code === 0xfeff ||
    (code >= 0x202a && code <= 0x202e) ||
    (code >= 0x2066 && code <= 0x2069)
  )
}

/** Contraseña sin caracteres de control ni invisibles. */
export function sanitizeContrasena(value: string): string {
  let clean = ''
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0
    if (!isDisallowed(code)) clean += char
    if (clean.length >= CONTRASENA_MAX) break
  }
  return clean
}

/** Solo letras (cualquier idioma) y espacios. */
export function sanitizeNombre(value: string): string {
  return value
    .replace(CONTROL_AND_INVISIBLE, '')
    .replace(/[^\p{L}\s]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, NOMBRE_MAX)
}

/** Correo sin espacios, controles ni caracteres fuera de una dirección. */
export function sanitizeCorreo(value: string): string {
  return value
    .replace(CONTROL_AND_INVISIBLE, '')
    .replace(/\s/g, '')
    .replace(/[^a-zA-Z0-9.@_+%-]/g, '')
    .slice(0, CORREO_MAX)
}

export function isValidCorreo(value: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)
}

export function sanitizeBusqueda(value: string): string {
  return value
    .replace(CONTROL_AND_INVISIBLE, '')
    .replace(/[<>]/g, '')
    .slice(0, BUSQUEDA_MAX)
}

/** Nombre listo para enviar al backend. */
export function toBackendNombre(value: string): string {
  return sanitizeNombre(value).trim()
}
