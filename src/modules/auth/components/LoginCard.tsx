import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '@/assets/Woox-Logo.png'
import { Field, TextField } from '@/shared'
import { useAuthSession } from '../session'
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
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errors, setErrors] = useState<LoginErrors>({})

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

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

    if (nextErrors.correo || nextErrors.contrasena) return

    login(correoLimpio)
    void navigate('/gestion', { replace: true })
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

      <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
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
            }}
          />
        </Field>

        <button
          type="submit"
          className="mt-1 inline-flex h-14 w-full items-center justify-center rounded-xl bg-amber-500 text-base font-semibold text-white shadow-sm transition hover:bg-amber-600 active:translate-y-px"
        >
          Login
        </button>
      </form>
    </section>
  )
}
