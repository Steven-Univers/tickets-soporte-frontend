import {
  Button,
  Dropdown,
  Field,
  FileDropzone,
  TextArea,
  TextField,
} from '@/shared'
import {
  useTicketForm,
  type TicketFormIdentity,
} from '../hooks/useTicketForm'
import { TICKET_PROBLEMA_TIPOS } from '../types/types'
import { CORREO_MAX } from '../utils/sanitize'
import { FormLogo } from './FormLogo'

const DESCRIPCION_MAX = 2500
const SIA1_FIELD_MAX = 2500

type TicketFormCardProps = {
  identity?: TicketFormIdentity
  embedded?: boolean
}

export function TicketFormCard({
  identity,
  embedded = false,
}: TicketFormCardProps) {
  const { values, errors, submitting, setField, onSubmit } = useTicketForm(identity)
  const descripcionCount = values.descripcion.length
  const fromSession = Boolean(identity)

  return (
    <section
      className={
        embedded
          ? 'mx-auto w-full min-w-0 max-w-xl rounded-2xl border border-gray-200 bg-white px-5 py-7 shadow-[0_10px_30px_rgba(28,25,23,0.08)] sm:px-9 sm:py-8'
          : 'w-full rounded-2xl border border-stone-200/80 bg-white/95 px-5 py-7 shadow-[0_18px_50px_rgba(28,25,23,0.08)] backdrop-blur-[2px] sm:px-9 sm:py-9'
      }
      aria-labelledby="ticket-title"
    >
      {embedded ? (
        <h2 id="ticket-title" className="sr-only">
          Ticket de Soporte
        </h2>
      ) : (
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
      )}

      <form
        className="flex flex-col gap-2 sm:gap-3"
        onSubmit={(event) => {
          void onSubmit(event)
        }}
        noValidate
      >
        {fromSession ? null : (
          <>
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

            <Field label="Correo electrónico" required error={errors.correo}>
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
          </>
        )}

        <Field label="Tipo de problema" required error={errors.tipo}>
          <Dropdown
            name="tipo"
            value={values.tipo}
            options={TICKET_PROBLEMA_TIPOS}
            placeholder="Selecciona el tipo de problema"
            error={Boolean(errors.tipo)}
            onChange={(tipo) => setField('tipo', tipo)}
          />
        </Field>

        <Field
          label="Descripción del problema"
          required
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

        {values.tipo === 'SIA 1' ? (
          <>
            <Field label="Accesos de RustDesk" optional>
              <TextArea
                name="accesosRustDesk"
                placeholder="ID, contraseña u otros datos de acceso."
                value={values.accesosRustDesk}
                maxLength={SIA1_FIELD_MAX}
                onChange={(event) =>
                  setField('accesosRustDesk', event.target.value)
                }
                className="min-h-24 rounded-xl px-4 py-3.5 text-[15px] placeholder:text-stone-400"
              />
            </Field>

            <Field label="Código de error de SIA" optional>
              <TextField
                name="codigoErrorSia"
                placeholder="Ej. ERR-1042"
                value={values.codigoErrorSia}
                maxLength={SIA1_FIELD_MAX}
                onChange={(event) =>
                  setField('codigoErrorSia', event.target.value)
                }
              />
            </Field>
          </>
        ) : null}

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
