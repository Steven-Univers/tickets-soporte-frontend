import { CONTRASENA_MIN } from './sanitize'

export type PasswordRule = {
  id: string
  label: string
  test: (value: string) => boolean
}

export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: 'length',
    label: `Mínimo ${CONTRASENA_MIN} caracteres`,
    test: (value) => value.length >= CONTRASENA_MIN,
  },
  {
    id: 'upper',
    label: 'Al menos 1 mayúscula',
    test: (value) => /\p{Lu}/u.test(value),
  },
  {
    id: 'number',
    label: 'Al menos 1 número',
    test: (value) => /\d/u.test(value),
  },
  {
    id: 'special',
    label: 'Al menos 1 carácter especial',
    test: (value) => /[^\p{L}\p{N}]/u.test(value),
  },
]

export function unmetPasswordRules(value: string) {
  return PASSWORD_RULES.filter((rule) => !rule.test(value))
}

export function isStrongPassword(value: string) {
  return unmetPasswordRules(value).length === 0
}

export type PasswordStrength = 'debil' | 'media' | 'fuerte'

/** Tres segmentos: débil, media o fuerte, según las reglas cumplidas. */
export function passwordStrength(value: string): PasswordStrength {
  const met = PASSWORD_RULES.length - unmetPasswordRules(value).length
  if (met === PASSWORD_RULES.length) return 'fuerte'
  if (met >= 2) return 'media'
  return 'debil'
}
