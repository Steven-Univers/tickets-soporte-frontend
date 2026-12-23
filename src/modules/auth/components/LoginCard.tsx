import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import logo from '@/assets/Woox-Logo.png'
import { Field, getApiErrorMessage, showErrorToast, TextField } from '@/shared'
import { homePathForRole } from '../roleAccess'
import { loginRequest } from '../services/login'
import { useAuthSession } from '../useAuthSession'
import {
  CONTRASENA_MAX,
  CORREO_MAX,
  isValidCorreo,
  sanitizeContrasena,
  sanitizeCorreo,
} from '../utils/sanitize'

type LoginErrors = {
  correo?: string
  contrasena?: string
}

export function LoginCard() {
  const navigate = useNavigate()
  const { login } = useAuthSession()
  const loginMutation = useMutation({ mutationFn: loginRequest })
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errors, setErrors] = useState<LoginErrors>({})
  const submitting = loginMutation.isPending
  const [submitError, setSubmitError] = useState<string>()

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const correoLimpio = sanitizeCorreo(correo).toLowerCase()
    const contrasenaLimpia = sanitizeContrasena(contrasena)
    const nextErrors: LoginErrors = {}

    if (!correoLimpio) {
      nextErrors.correo = 'El correo es obligatorio'
    } else if (!isValidCorreo(correoLimpio)) {
      nextErrors.correo = 'Ingresa un correo válido'
    }

    if (!contrasenaLimpia) {
      nextErrors.contrasena = 'La contraseña es obligatoria'
    }

    setCorreo(correoLimpio)
    setContrasena(contrasenaLimpia)
    setErrors(nextErrors)
    setSubmitError(undefined)

    if (nextErrors.correo || nextErrors.contrasena) return

    try {
      const result = await loginMutation.mutateAsync({
        correo: correoLimpio,
        contrasena: contrasenaLimpia,
      })
      login({
        correo: result.usuario.correo,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: result.expiresIn,
        usuario: result.usuario,
      })
      void navigate(homePathForRole(result.usuario.rol), { replace: true })
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        error instanceof Error ? error.message : 'No se pudo iniciar sesión',
      )
      setSubmitError(message)
      showErrorToast(message)
    }
  }

  return (
    <section
      className="w-full max-w-125 rounded-2xl bg-white px-8 pt-9 pb-9 shadow-[0_18px_50px_rgba(28,25,23,0.12)] sm:px-11 sm:pt-10 sm:pb-10"
      aria-labelledby="login-title"
    >
      <header className="mb-7 flex flex-col items-center text-center">
        <img
          src={logo}
          alt="WooX"
          className="h-36 w-auto object-contain"
        />
        <h1
          id="login-title"
          className="text-[36px] font-bold tracking-tight text-stone-900"
        >
          Bienvenido
        </h1>
        <p className="mt-1.5 text-xl text-stone-500">
          Ingresa tus credenciales para continuar
        </p>
      </header>

      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          void onSubmit(event)
        }}
        noValidate
      >
        <Field label="Correo" error={errors.correo}>
          <TextField
            name="correo"
            type="email"
            inputMode="email"
            placeholder="ejemplo@gmail.com"
            value={correo}
            maxLength={CORREO_MAX}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            error={Boolean(errors.correo)}
            className="h-14! text-base!"
            onChange={(event) => {
              setCorreo(sanitizeCorreo(event.target.value))
              setErrors((current) => ({ ...current, correo: undefined }))
              setSubmitError(undefined)
            }}
          />
        </Field>

        <Field label="Contraseña" error={errors.contrasena}>
          <TextField
            name="contrasena"
            type="password"
            placeholder="ejemplo123"
            value={contrasena}
            maxLength={CONTRASENA_MAX}
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            error={Boolean(errors.contrasena)}
            className="h-14! text-base!"
            onChange={(event) => {
              setContrasena(sanitizeContrasena(event.target.value))
              setErrors((current) => ({ ...current, contrasena: undefined }))
              setSubmitError(undefined)
            }}
          />
        </Field>

        {submitError ? (
          <p className="text-sm text-red-500" role="alert">
            {submitError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 inline-flex h-14 w-full items-center justify-center rounded-xl bg-amber-500 text-base font-semibold text-white shadow-sm transition hover:bg-amber-600 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
        >
          {submitting ? 'Ingresando...' : 'Login'}
        </button>
      </form>
    </section>
  )
}
