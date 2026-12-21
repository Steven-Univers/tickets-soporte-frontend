import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import fondoLogin from '@/assets/FondoLogin.png'
import logo from '@/assets/Woox-Logo.png'
import {
  Button,
  Field,
  getApiErrorMessage,
  getQueryErrorMessage,
  showErrorToast,
  Skeleton,
  TextArea,
} from '@/shared'
import { EncuestaRating } from '../components/EncuestaRating'
import {
  useEncuestaPublicaQuery,
  useSubmitEncuestaPublica,
} from '../ticketsMutations'
import {
  ENCUESTA_COMENTARIO_CLIENTE_MAX,
  sanitizeEncuestaComentario,
  sanitizeEncuestaToken,
} from '../utils/sanitize'
import {
  showEncuestaLoadErrorAlert,
  showEncuestaRespondidaAlert,
  showEncuestaSendErrorAlert,
} from '../utils/submitAlerts'

type EncuestaErrors = {
  calificacionAtencion?: string
  calificacionSolucion?: string
  problemaSolucionado?: string
}

function EncuestaShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden bg-[#f5f5f5] px-4 py-6 sm:px-6 sm:py-10 md:px-8"
      style={{
        backgroundImage: `url(${fondoLogin})`,
        backgroundSize: 'cover',
        backgroundPosition: 'right top',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="relative z-10 w-full max-w-130">{children}</div>
    </div>
  )
}

export function EncuestaPage() {
  const { token: rawToken } = useParams()
  const token = sanitizeEncuestaToken(rawToken ?? '')
  const encuestaQuery = useEncuestaPublicaQuery(token)
  const submitEncuesta = useSubmitEncuestaPublica()
  const encuesta = encuestaQuery.data ?? null
  const loading = Boolean(token) && encuestaQuery.isLoading
  const loadError = !token
    ? 'El enlace de la encuesta no es válido'
    : getQueryErrorMessage(
        encuestaQuery.error,
        encuestaQuery.error instanceof Error
          ? encuestaQuery.error.message
          : 'No se pudo abrir la encuesta',
      ) ?? null
  const [calificacionAtencion, setCalificacionAtencion] = useState<number | null>(
    null,
  )
  const [calificacionSolucion, setCalificacionSolucion] = useState<number | null>(
    null,
  )
  const [problemaSolucionado, setProblemaSolucionado] = useState<boolean | null>(
    null,
  )
  const [comentarioCliente, setComentarioCliente] = useState('')
  const [errors, setErrors] = useState<EncuestaErrors>({})
  const submitting = submitEncuesta.isPending
  const [enviada, setEnviada] = useState(false)
  const loadAlertShown = useRef(false)
  const alreadyAnswered = Boolean(encuesta?.respondido)

  useEffect(() => {
    if (!loadError || loadAlertShown.current) return
    loadAlertShown.current = true
    void showEncuestaLoadErrorAlert(loadError)
  }, [loadError])

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting || !token) return

    const nextErrors: EncuestaErrors = {}
    if (!calificacionAtencion) {
      nextErrors.calificacionAtencion = 'Califica la atención recibida'
    }
    if (!calificacionSolucion) {
      nextErrors.calificacionSolucion = 'Califica la solución del problema'
    }
    if (problemaSolucionado === null) {
      nextErrors.problemaSolucionado = 'Indica si el problema se solucionó'
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      showErrorToast('Completa los campos obligatorios')
      return
    }

    setErrors({})
    try {
      const comentario = sanitizeEncuestaComentario(
        comentarioCliente,
        ENCUESTA_COMENTARIO_CLIENTE_MAX,
      ).trim()
      await submitEncuesta.mutateAsync({
        token,
        respuesta: {
          calificacionAtencion: calificacionAtencion as number,
          calificacionSolucion: calificacionSolucion as number,
          problemaSolucionado: problemaSolucionado as boolean,
          comentarioCliente: comentario || undefined,
        },
      })
      setEnviada(true)
      await showEncuestaRespondidaAlert()
    } catch (cause) {
      await showEncuestaSendErrorAlert(
        getApiErrorMessage(
          cause,
          cause instanceof Error
            ? cause.message
            : 'No se pudo enviar la encuesta',
        ),
      )
    }
  }

  return (
    <EncuestaShell>
      <section
        className="w-full rounded-2xl border border-stone-200/80 bg-white/95 px-5 py-7 shadow-[0_18px_50px_rgba(28,25,23,0.08)] backdrop-blur-[2px] sm:px-9 sm:py-9"
        aria-labelledby="encuesta-title"
      >
        <header className="mb-3 flex flex-col items-center text-center sm:mb-4">
          <img
            src={logo}
            alt="Woox"
            className="mb-1 h-30 w-auto max-w-full object-contain sm:mb-3 sm:h-36"
          />
          <h1
            id="encuesta-title"
            className="text-2xl font-bold tracking-tight text-stone-900 sm:text-[28px]"
          >
            Encuesta de satisfacción
          </h1>
          <p className="mt-2 max-w-[32ch] text-sm text-stone-500 sm:max-w-none">
            Califica la atención recibida con tu ticket
          </p>
        </header>

        {loading ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            <Skeleton className="mx-auto h-4 w-40" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-12 w-full rounded-2xl" />
          </div>
        ) : loadError && !encuesta ? (
          <p className="text-center text-sm text-stone-600">{loadError}</p>
        ) : enviada || alreadyAnswered ? (
          <p className="text-center text-base text-stone-600">
            Gracias. Tu respuesta quedó registrada.
          </p>
        ) : encuesta ? (
          <form
            className="flex flex-col gap-6"
            onSubmit={(event) => {
              void onSubmit(event)
            }}
            noValidate
          >
            <p className="text-sm text-stone-500">
              Ticket: {encuesta.nombreTicket}
            </p>

            <div className="flex flex-col gap-2">
              <span className="text-lg font-semibold tracking-wide text-stone-700">
                Comentario de {encuesta.tecnico}
              </span>
              <div className="min-h-24 rounded-xl border border-stone-200 bg-white px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap text-stone-800">
                {encuesta.comentarioTecnico}
              </div>
            </div>

            <EncuestaRating
              label="Atención recibida"
              value={calificacionAtencion}
              error={errors.calificacionAtencion}
              onChange={(value) => {
                setCalificacionAtencion(value)
                setErrors((current) => ({
                  ...current,
                  calificacionAtencion: undefined,
                }))
              }}
            />

            <EncuestaRating
              label="Solución del problema"
              value={calificacionSolucion}
              error={errors.calificacionSolucion}
              onChange={(value) => {
                setCalificacionSolucion(value)
                setErrors((current) => ({
                  ...current,
                  calificacionSolucion: undefined,
                }))
              }}
            />

            <fieldset className="flex w-full flex-col gap-2">
              <legend className="text-lg font-semibold tracking-wide text-stone-700">
                ¿El problema se solucionó?
                <span className="ml-0.5 font-bold text-red-500" aria-hidden="true">
                  *
                </span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: true, label: 'Sí' },
                  { value: false, label: 'No' },
                ].map((option) => {
                  const selected = problemaSolucionado === option.value
                  return (
                    <button
                      key={option.label}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setProblemaSolucionado(option.value)
                        setErrors((current) => ({
                          ...current,
                          problemaSolucionado: undefined,
                        }))
                      }}
                      className={`h-11 min-w-20 cursor-pointer rounded-xl border px-4 text-base font-semibold transition ${
                        selected
                          ? 'border-amber-500 bg-amber-500 text-white'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-amber-500 hover:bg-amber-50'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
              {errors.problemaSolucionado ? (
                <span className="text-sm text-red-500" role="alert">
                  {errors.problemaSolucionado}
                </span>
              ) : null}
            </fieldset>

            <Field
              label="Comentario"
              optional
              trailing={
                <span className="shrink-0 text-xs text-stone-400 tabular-nums">
                  {comentarioCliente.length.toLocaleString('en-US')} /{' '}
                  {ENCUESTA_COMENTARIO_CLIENTE_MAX.toLocaleString('en-US')}
                </span>
              }
            >
              <TextArea
                name="comentarioCliente"
                placeholder="Cuéntanos cómo fue la atención."
                value={comentarioCliente}
                maxLength={ENCUESTA_COMENTARIO_CLIENTE_MAX}
                onChange={(event) => {
                  setComentarioCliente(
                    sanitizeEncuestaComentario(
                      event.target.value,
                      ENCUESTA_COMENTARIO_CLIENTE_MAX,
                    ),
                  )
                }}
                className="min-h-32 rounded-xl px-4 py-3.5 text-[15px] placeholder:text-stone-400 sm:min-h-26"
              />
            </Field>

            <Button
              type="submit"
              disabled={submitting}
              className="mt-1 bg-amber-500 hover:bg-amber-600 focus-visible:ring-amber-300"
            >
              {submitting ? 'Enviando...' : 'Enviar encuesta'}
            </Button>
          </form>
        ) : (
          <p className="text-center text-sm text-stone-600">
            El enlace de la encuesta no es válido
          </p>
        )}
      </section>
    </EncuestaShell>
  )
}
