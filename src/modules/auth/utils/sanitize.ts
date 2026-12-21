const CONTROL_AND_INVISIBLE =
  /[\u0000-\u001F\u007F\u200B-\u200D\uFEFF\u202A-\u202E\u2066-\u2069]/g // eslint-disable-line no-control-regex

export const CORREO_MAX = 254
export const CONTRASENA_MAX = 128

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

/**
 * Contraseña sin caracteres de control ni invisibles.
 * Conserva símbolos imprimibles para no alterar la clave real.
 */
export function sanitizeContrasena(value: string): string {
  return value.replace(CONTROL_AND_INVISIBLE, '').slice(0, CONTRASENA_MAX)
}
