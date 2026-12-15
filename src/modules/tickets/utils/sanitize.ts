const CONTROL_CHARS = /[\u0000-\u001F\u007F<>]/g

export function sanitizeBusqueda(value: string): string {
  return value.replace(CONTROL_CHARS, '').slice(0, 80)
}
