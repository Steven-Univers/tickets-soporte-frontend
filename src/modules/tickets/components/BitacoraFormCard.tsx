import { useEffect, useState, type FormEvent } from 'react'
import {
  ButtonComponent,
  Dropdown,
  Field,
  FileDropzone,
  getApiErrorMessage,
  getApiErrorStatus,
  showErrorToast,
  TextArea,
} from '@/shared'
import {
  useSaveTicketBitacora,
  useSendEncuestaTicket,
} from '../ticketsMutations'
import { useTicketBitacora } from '../ticketsQueries'
import { bitacoraEstatusFromTicket } from '../utils/estadoGestion'
import type { BitacoraEstatus, ManagedTicket } from '../types/types'
import { BITACORA_ESTATUS } from '../types/types'
import {
  BITACORA_DESCRIPCION_MAX,
  sanitizeBitacoraDescripcion,
} from '../utils/sanitize'
import {
  askConfirmEncuesta,
  askEncuestaComentario,
  askSendEncuesta,
  confirmSaveBitacora,
  confirmSendBitacora,
  showBitacoraSentAlert,
  showEncuestaEnviada,
  showEncuestaSendErrorAlert,
} from '../utils/submitAlerts'

type BitacoraFormCardProps = {
  ticket: ManagedTicket
  onSaved: () => void
  onDirtyChange?: (dirty: boolean) => void
  mode?: 'edit' | 'send'
}

type BitacoraErrors = {
  estatus?: string
  descripcionSolucion?: string
}

export function BitacoraFormCard({
  ticket,
  onSaved,
  onDirtyChange,
  mode = 'send',
}: BitacoraFormCardProps) {
  const saved = useTicketBitacora(ticket.id)
  const saveBitacora = useSaveTicketBitacora()
  const sendEncuesta = useSendEncuestaTicket()
  const [estatus, setEstatus] = useState<BitacoraEstatus>(
    saved?.estatus ?? bitacoraEstatusFromTicket(ticket.estado),
  )
  const [descripcionSolucion, setDescripcionSolucion] = useState(
    saved?.descripcionSolucion ?? '',
  )
  const [capturas, setCapturas] = useState<File[]>([])
  const [errors, setErrors] = useState<BitacoraErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [sendingEncuesta, setSendingEncuesta] = useState(false)
  const descripcionCount = descripcionSolucion.length
  const editing = mode === 'edit'
  const baselineDescripcion = sanitizeBitacoraDescripcion(
    saved?.descripcionSolucion ?? '',
  ).trim()
  const currentDescripcion = sanitizeBitacoraDescripcion(descripcionSolucion).trim()
  const dirty =
    estatus !== (saved?.estatus ?? bitacoraEstatusFromTicket(ticket.estado)) ||
    currentDescripcion !== baselineDescripcion ||
    capturas.length > 0

  useEffect(() => {
    onDirtyChange?.(dirty)
  }, [dirty, onDirtyChange])

  const encuestaYaEnviada = Boolean(saved?.encuestaCorreo)
  const puedeEnviarEncuesta = saved?.puedeEnviarEncuesta !== false
  const encuestaButtonLabel = encuestaYaEnviada
    ? 'Reenviar encuesta'
    : 'Enviar encuesta'

  const showEncuestaError = async (cause: unknown) => {
    const message = getApiErrorMessage(
      cause,
      cause instanceof Error ? cause.message : 'No se pudo enviar la encuesta',
    )
    if (getApiErrorStatus(cause) === 409) {
      await showEncuestaSendErrorAlert(message)
      return
    }
    showErrorToast(message)
  }

  const enviarEncuesta = async (comentario: string) => {
    const enviada = await sendEncuesta.mutateAsync({
      ticketId: ticket.id,
      comentario,
    })
    await showEncuestaEnviada(enviada.encuestaCorreo)
  }

  const onSendEncuesta = async () => {
    if (sendingEncuesta || submitting || !saved || !puedeEnviarEncuesta) return
    try {
      const confirmed = await askConfirmEncuesta(encuestaYaEnviada, ticket.correo)
      if (!confirmed) return
      const comentario = await askEncuestaComentario(ticket.nombre, ticket.correo)
      if (!comentario) return
      setSendingEncuesta(true)
      await enviarEncuesta(comentario)
      onSaved()
    } catch (cause) {
      await showEncuestaError(cause)
    } finally {
      setSendingEncuesta(false)
    }
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting || sendingEncuesta) return
    if (editing && !dirty) return

    const descripcion = sanitizeBitacoraDescripcion(descripcionSolucion).trim()
    const nextErrors: BitacoraErrors = {}

    if (!estatus) {
      nextErrors.estatus = 'El estatus del problema es obligatorio'
    }
    if (!descripcion) {
      nextErrors.descripcionSolucion = 'La descripción de la solución es obligatoria'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      showErrorToast('Completa los campos obligatorios')
      return
    }

    setErrors({})

    const confirmed = editing
      ? await confirmSaveBitacora()
      : await confirmSendBitacora()
    if (!confirmed) return

    setSubmitting(true)
    try {
      await saveBitacora.mutateAsync({
        ticketId: ticket.id,
        estatus,
        descripcionSolucion: descripcion,
        capturas,
      })
      if (editing) {
        await showBitacoraSentAlert()
      } else {
        const sendEncuesta = await askSendEncuesta()
        if (sendEncuesta) {
          const comentario = await askEncuestaComentario(ticket.nombre, ticket.correo)
          if (comentario) {
            try {
              await enviarEncuesta(comentario)
            } catch (cause) {
              await showEncuestaError(cause)
            }
          }
        }
      }
      onSaved()
    } catch (cause) {
      showErrorToast(
        getApiErrorMessage(
          cause,
          cause instanceof Error ? cause.message : 'No se pudo guardar la bitácora',
        ),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      className="mx-auto w-full min-w-0 max-w-xl rounded-2xl border border-gray-200 bg-white px-9 py-8 shadow-[0_10px_30px_rgba(28,25,23,0.08)]"
      aria-labelledby="bitacora-title"
    >
      <h2 id="bitacora-title" className="sr-only">
        Bitácora del ticket
      </h2>

      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          void onSubmit(event)
        }}
        noValidate
      >
        <Field label="Estatus del problema" required error={errors.estatus}>
          <Dropdown
            name="estatus"
            value={estatus}
            options={BITACORA_ESTATUS}
            placeholder="Selecciona el estatus"
            error={Boolean(errors.estatus)}
            onChange={(value) => {
              setEstatus(value)
              setErrors((current) => ({ ...current, estatus: undefined }))
            }}
          />
        </Field>

        <Field
          label="Descripción de la solución"
          required
          error={errors.descripcionSolucion}
          trailing={
            <span className="shrink-0 text-xs text-stone-400 tabular-nums">
              {descripcionCount.toLocaleString('en-US')} /{' '}
              {BITACORA_DESCRIPCION_MAX.toLocaleString('en-US')}
            </span>
          }
        >
          <TextArea
            name="descripcionSolucion"
            placeholder="Agrega comentarios."
            value={descripcionSolucion}
            maxLength={BITACORA_DESCRIPCION_MAX}
            error={Boolean(errors.descripcionSolucion)}
            onChange={(event) => {
              setDescripcionSolucion(sanitizeBitacoraDescripcion(event.target.value))
              setErrors((current) => ({
                ...current,
                descripcionSolucion: undefined,
              }))
            }}
            className="min-h-32 rounded-xl px-4 py-3.5 text-[15px] placeholder:text-stone-400 sm:min-h-26"
          />
        </Field>

        <Field label="Capturas de pantalla" optional>
          <FileDropzone files={capturas} onChange={setCapturas} />
        </Field>

        <div
          className={
            editing
              ? 'mt-2 flex flex-wrap items-center justify-center gap-3'
              : 'mt-2 flex flex-col'
          }
        >
          {editing && puedeEnviarEncuesta ? (
            <ButtonComponent
              type="button"
              variant="secondary"
              onClick={() => {
                void onSendEncuesta()
              }}
              disabled={submitting || !saved}
              isLoading={sendingEncuesta}
              loadingText={encuestaYaEnviada ? 'Reenviando...' : 'Enviando...'}
            >
              {encuestaButtonLabel}
            </ButtonComponent>
          ) : null}

          <ButtonComponent
            type="submit"
            variant="success"
            className={editing ? '' : 'h-12 w-full rounded-2xl'}
            disabled={sendingEncuesta || (editing && !dirty)}
            isLoading={submitting}
            loadingText={editing ? 'Guardando...' : 'Enviando...'}
          >
            {editing ? 'Guardar cambios' : 'Enviar bitácora'}
          </ButtonComponent>
        </div>
      </form>
    </section>
  )
}
