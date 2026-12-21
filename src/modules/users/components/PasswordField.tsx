import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { TextField } from '@/shared'
import { CONTRASENA_MAX } from '../utils/sanitize'

type PasswordFieldProps = {
  id: string
  name: string
  label: string
  value: string
  error?: string
  autoComplete: string
  filled?: boolean
  onChange: (value: string) => void
  onFocus?: () => void
}

export function PasswordField({
  id,
  name,
  label,
  value,
  error,
  autoComplete,
  filled = false,
  onChange,
  onFocus,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-xs font-semibold tracking-wide text-stone-800 uppercase"
      >
        {label}
        <span className="ml-0.5 text-red-500" aria-hidden="true">
          *
        </span>
      </label>
      <div className="relative">
        <TextField
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          maxLength={CONTRASENA_MAX}
          error={Boolean(error)}
          className={`h-12! pr-12! text-sm! ${
            error
              ? ''
              : 'hover:ring-3 hover:ring-amber-500 focus:ring-0!'
          } ${filled ? 'bg-[#fbf4e8]!' : ''}`}
          onFocus={onFocus}
          onChange={(event) => onChange(event.target.value)}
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
      {error ? (
        <span className="text-sm text-red-500" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  )
}
