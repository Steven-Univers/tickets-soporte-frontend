export const CONTRASENA_MIN = 6
export const CONTRASENA_MAX = 128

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
