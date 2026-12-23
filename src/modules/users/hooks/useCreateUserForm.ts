import { useState, type FormEvent } from 'react'
import { getApiErrorMessage, showErrorToast, showSuccessToast } from '@/shared'
import type { CreateUserFormValues, UserRole } from '../types/types'
import { USER_ROLES } from '../types/types'
import { useCreateUser } from '../usersMutations'
import { isStrongPassword } from '../utils/passwordRules'
import {
  CREATE_CONTRASENA_MIN,
  isValidCorreo,
  sanitizeContrasena,
  sanitizeCorreo,
  sanitizeNombre,
  toBackendNombre,
} from '../utils/sanitize'
import { confirmCreateUser } from '../utils/submitAlerts'

const initialValues: CreateUserFormValues = {
  nombre: '',
  correo: '',
  contrasena: '',
  rol: '',
}

export type CreateUserFormErrors = Partial<
  Record<'nombre' | 'correo' | 'contrasena' | 'rol', string>
>

function isUserRole(value: string): value is UserRole {
  return USER_ROLES.includes(value as UserRole)
}

export function useCreateUserForm(onCreated: () => void) {
  const createUser = useCreateUser()
  const [values, setValues] = useState<CreateUserFormValues>(initialValues)
  const [errors, setErrors] = useState<CreateUserFormErrors>({})
  const submitting = createUser.isPending

  const setField = <K extends keyof CreateUserFormValues>(
    key: K,
    value: CreateUserFormValues[K],
  ) => {
    let nextValue = value
    if (key === 'nombre' && typeof value === 'string') {
      nextValue = sanitizeNombre(value) as CreateUserFormValues[K]
    }
    if (key === 'correo' && typeof value === 'string') {
      nextValue = sanitizeCorreo(value) as CreateUserFormValues[K]
    }
    if (key === 'contrasena' && typeof value === 'string') {
      nextValue = sanitizeContrasena(value) as CreateUserFormValues[K]
    }

    setValues((current) => ({ ...current, [key]: nextValue }))
    setErrors((current) => {
      if (!(key in current)) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const nombre = toBackendNombre(values.nombre)
    const correo = sanitizeCorreo(values.correo).toLowerCase()
    const contrasena = sanitizeContrasena(values.contrasena)
    const nextErrors: CreateUserFormErrors = {}

    if (!nombre) {
      nextErrors.nombre = 'El Nombre es obligatorio'
    }
    if (!correo) {
      nextErrors.correo = 'El correo es obligatorio'
    } else if (!isValidCorreo(correo)) {
      nextErrors.correo = 'Ingresa un correo válido'
    }
    if (!contrasena) {
      nextErrors.contrasena = 'La contraseña es obligatoria'
    } else if (contrasena.length < CREATE_CONTRASENA_MIN) {
      nextErrors.contrasena = `La contraseña debe tener al menos ${CREATE_CONTRASENA_MIN} caracteres`
    } else if (!isStrongPassword(contrasena)) {
      nextErrors.contrasena = 'La contraseña no cumple los requisitos de seguridad'
    }
    if (!values.rol || !isUserRole(values.rol)) {
      nextErrors.rol = 'El rol es obligatorio'
    }

    if (Object.keys(nextErrors).length > 0 || !isUserRole(values.rol)) {
      setErrors(nextErrors)
      showErrorToast('Completa los campos obligatorios')
      return
    }

    setErrors({})

    const confirmed = await confirmCreateUser(nombre)
    if (!confirmed) return

    try {
      await createUser.mutateAsync({
        nombre,
        correo,
        contrasena,
        rol: values.rol,
      })
      showSuccessToast(`Se creó al usuario "${nombre}" con éxito`)
      onCreated()
    } catch (error) {
      showErrorToast(
        getApiErrorMessage(
          error,
          'No se pudo crear el usuario. Inténtalo de nuevo.',
        ),
      )
    }
  }

  return {
    values,
    errors,
    submitting,
    setField,
    onSubmit,
  }
}
