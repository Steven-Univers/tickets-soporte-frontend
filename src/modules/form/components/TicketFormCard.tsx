import {
  Button,
  Field,
  FileDropzone,
  TextArea,
  TextField,
} from '@/shared'
import { useTicketForm } from '../hooks/useTicketForm'
import { FormLogo } from './FormLogo'

const DESCRIPCION_MAX = 2500

export function TicketFormCard() {
  const { values, errors, submitting, setField, onSubmit } = useTicketForm()
  const descripcionCount = values.descripcion.length

  return (
    <section
      className="w-full rounded-2xl border border-stone-200/80 bg-white/95 px-5 py-7 shadow-[0_18px_50px_rgba(28,25,23,0.08)] backdrop-blur-[2px] sm:px-9 sm:py-9"
      aria-labelledby="ticket-title"
    >
      <header className="mb-3 flex flex-col items-center text-center sm:mb-4">
        <FormLogo className="mb-1 sm:mb-3" />
        <h2
          id="ticket-title"
          className="text-2xl font-bold tracking-tight text-stone-900 sm:text-[28px]"
        >
          Ticket de Soporte
        </h2>
        <p className="mt-2 max-w-[32ch] text-sm text-stone-500 sm:max-w-none">
          Describe el problema para generar tu reporte
        </p>
      </header>

      <form
        className="flex flex-col gap-2 sm:gap-3"
        onSubmit={onSubmit}
        noValidate
      >
        <Field label="Nombre" required error={errors.nombre}>
          <TextField
            name="nombre"
            placeholder="Ej. Juan Pérez"
            value={values.nombre}
            onChange={(event) => setField('nombre', event.target.value)}
            inputMode="text"
            autoComplete="name"
            title="Solo se permiten letras"
            error={Boolean(errors.nombre)}
          />
        </Field>

        <Field label="Fecha" required error={errors.fecha}>
          <TextField
            name="fecha"
            type="date"
            value={values.fecha}
            onChange={(event) => setField('fecha', event.target.value)}
            onClick={(event) => {
              const input = event.currentTarget as HTMLInputElement & {
                showPicker?: () => void
              }
              input.showPicker?.()
            }}
            onFocus={(event) => {
              const input = event.currentTarget as HTMLInputElement & {
                showPicker?: () => void
              }
              input.showPicker?.()
            }}
            error={Boolean(errors.fecha)}
          />
        </Field>

        <Field
          label="Descripción del problema"
          required
          labelClassName="uppercase"
          error={errors.descripcion}
          trailing={
            <span className="shrink-0 text-xs text-stone-400 tabular-nums">
              {descripcionCount.toLocaleString('en-US')} /{' '}
              {DESCRIPCION_MAX.toLocaleString('en-US')}
            </span>
          }
        >
          <TextArea
            name="descripcion"
            placeholder="Agrega comentarios."
            value={values.descripcion}
            maxLength={DESCRIPCION_MAX}
            onChange={(event) => setField('descripcion', event.target.value)}
            error={Boolean(errors.descripcion)}
            className="min-h-32 rounded-xl px-4 py-3.5 text-[15px] placeholder:text-stone-400 sm:min-h-26"
          />
        </Field>

        <Field label="Capturas de pantalla" optional>
          <FileDropzone
            files={values.capturas}
            onChange={(files) => setField('capturas', files)}
          />
        </Field>

        <Button
          type="submit"
          disabled={submitting}
          className="mt-1 bg-amber-500 hover:bg-amber-600 focus-visible:ring-amber-300"
        >
          {submitting ? 'Enviando...' : 'Enviar ticket'}
        </Button>
      </form>
    </section>
  )
}
