import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, UserPlus } from 'lucide-react'
import { Dropdown, Field, TextField } from '@/shared'
import type { CreateUserFormValues, UserRole } from '../types/types'
import { USER_ROLE_OPTIONS } from '../types/types'
import type { CreateUserFormErrors } from '../hooks/useCreateUserForm'
import { CONTRASENA_MAX, CORREO_MAX, NOMBRE_MAX } from '../utils/sanitize'
import { PasswordStrength } from './PasswordStrength'

type CreateUserFormCardProps = {
  formId: string
  values: CreateUserFormValues
  errors: CreateUserFormErrors
  setField: <K extends keyof CreateUserFormValues>(
    key: K,
    value: CreateUserFormValues[K],
  ) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function CreateUserFormCard({
  formId,
  values,
  errors,
  setField,
  onSubmit,
}: CreateUserFormCardProps) {
  const [visible, setVisible] = useState(false)

  return (
    <section>
      <div className="mb-5 flex items-center gap-2.5">
        <UserPlus className="h-5 w-5 text-amber-500" strokeWidth={2} />
        <h3 className="text-base font-semibold text-stone-900">
          Datos del usuario
        </h3>
      </div>

      <form
        id={formId}
        className="flex flex-col gap-4"
        onSubmit={onSubmit}
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Nombre"
            required
            error={errors.nombre}
            labelClassName="text-sm!"
          >
            <TextField
              name="nombre"
              placeholder="Ej. Juan Pérez"
              value={values.nombre}
              maxLength={NOMBRE_MAX}
              autoComplete="name"
              title="Solo se permiten letras"
              error={Boolean(errors.nombre)}
              onChange={(event) => setField('nombre', event.target.value)}
            />
          </Field>

          <Field
            label="Correo"
            required
            error={errors.correo}
            labelClassName="text-sm!"
          >
            <TextField
              name="correo"
              type="email"
              inputMode="email"
              placeholder="ejemplo@correo.com"
              value={values.correo}
              maxLength={CORREO_MAX}
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              error={Boolean(errors.correo)}
              onChange={(event) => setField('correo', event.target.value)}
            />
          </Field>
        </div>

        <Field
          label="Contraseña"
          required
          error={errors.contrasena}
          labelClassName="text-sm!"
        >
          <div className="relative">
            <TextField
              name="contrasena"
              type={visible ? 'text' : 'password'}
              placeholder="Crea una contraseña segura"
              value={values.contrasena}
              maxLength={CONTRASENA_MAX}
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              error={Boolean(errors.contrasena)}
              className="pr-12"
              onChange={(event) => setField('contrasena', event.target.value)}
            />
            <button
              type="button"
              aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              onClick={() => setVisible((current) => !current)}
              className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-stone-400 hover:text-stone-600"
            >
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <PasswordStrength value={values.contrasena} />
        </Field>

        <Field
          label="Rol"
          required
          error={errors.rol}
          labelClassName="text-sm!"
        >
          <Dropdown
            name="rol"
            value={values.rol}
            options={USER_ROLE_OPTIONS}
            placeholder="Selecciona el rol"
            error={Boolean(errors.rol)}
            onChange={(rol: UserRole) => setField('rol', rol)}
          />
        </Field>
      </form>
    </section>
  )
}
