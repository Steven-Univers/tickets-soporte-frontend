import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getApiErrorMessage, showErrorToast } from '@/shared'
import { createTicket } from '../services/api-Tickets'
import type {
  TicketFormPayload,
  TicketFormValues,
  TicketProblemaTipo,
} from '../types/types'
import {
  isValidCorreo,
  sanitizeCorreo,
  sanitizeDescripcion,
  sanitizeNombre,
  toBackendNombre,
  todayIsoDate,
} from '../utils/sanitize'
import {
  confirmSendTicket,
  showTicketSendErrorAlert,
  showTicketSentAlert,
} from '../utils/submitAlerts'

const initialValues: TicketFormValues = {
  nombre: '',
  correo: '',
  tipo: '',
  descripcion: '',
  accesosRustDesk: '',
  codigoErrorSia: '',
  capturas: [],
}

export type { TicketFormPayload }

export type TicketFormErrors = Partial<
  Record<'nombre' | 'correo' | 'tipo' | 'descripcion', string>
>

const SIA1_TIPO: TicketProblemaTipo = 'SIA 1'

export function useTicketForm() {
  const queryClient = useQueryClient()
  const createTicketMutation = useMutation({
    mutationFn: createTicket,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })
  const [values, setValues] = useState<TicketFormValues>(initialValues)
  const [errors, setErrors] = useState<TicketFormErrors>({})
  const [sent, setSent] = useState(false)
  const submitting = createTicketMutation.isPending

  const setField = <K extends keyof TicketFormValues>(
    key: K,
    value: TicketFormValues[K],
  ) => {
    setSent(false)

    let nextValue = value
    if (key === 'nombre' && typeof value === 'string') {
      nextValue = sanitizeNombre(value) as TicketFormValues[K]
    }
    if (key === 'correo' && typeof value === 'string') {
      nextValue = sanitizeCorreo(value) as TicketFormValues[K]
    }
    if (
      (key === 'descripcion' ||
        key === 'accesosRustDesk' ||
        key === 'codigoErrorSia') &&
      typeof value === 'string'
    ) {
      nextValue = sanitizeDescripcion(value) as TicketFormValues[K]
    }

    setValues((current) => {
      const next = { ...current, [key]: nextValue }
      if (key === 'tipo' && nextValue !== SIA1_TIPO) {
        next.accesosRustDesk = ''
        next.codigoErrorSia = ''
      }
      return next
    })
    setErrors((current) => {
      if (!(key in current)) return current
      const next = { ...current }
      delete next[key as keyof TicketFormErrors]
      return next
    })
  }

  const buildPayload = (): TicketFormPayload | null => {
    if (!values.tipo) return null

    const payload: TicketFormPayload = {
      nombre: toBackendNombre(values.nombre),
      correo: sanitizeCorreo(values.correo).toLowerCase(),
      tipo: values.tipo,
      fecha: todayIsoDate(),
      descripcion: sanitizeDescripcion(values.descripcion).trim(),
      capturas: values.capturas,
    }

    if (values.tipo === SIA1_TIPO) {
      payload.accesosRustDesk = sanitizeDescripcion(values.accesosRustDesk).trim()
      payload.codigoErrorSia = sanitizeDescripcion(values.codigoErrorSia).trim()
    }

    return payload
  }

  const reset = () => {
    setValues(initialValues)
    setErrors({})
    setSent(false)
    createTicketMutation.reset()
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const payload = buildPayload()
    const nextErrors: TicketFormErrors = {}
    const nombre = toBackendNombre(values.nombre)
    const correo = sanitizeCorreo(values.correo).toLowerCase()
    const descripcion = sanitizeDescripcion(values.descripcion).trim()

    if (!nombre) {
      nextErrors.nombre = 'El Nombre es obligatorio'
    }
    if (!correo) {
      nextErrors.correo = 'El correo es obligatorio'
    } else if (!isValidCorreo(correo)) {
      nextErrors.correo = 'Ingresa un correo válido'
    }
    if (!values.tipo) {
      nextErrors.tipo = 'El Tipo de problema es obligatorio'
    }
    if (!descripcion) {
      nextErrors.descripcion = 'La Descripción del problema es obligatoria'
    }

    if (Object.keys(nextErrors).length > 0 || !payload) {
      setErrors(nextErrors)
      showErrorToast('Completa los campos obligatorios')
      return
    }

    setErrors({})

    const confirmed = await confirmSendTicket()
    if (!confirmed) return

    try {
      await createTicketMutation.mutateAsync(payload)
      setSent(true)
      await showTicketSentAlert()
      reset()
    } catch (error) {
      await showTicketSendErrorAlert(
        getApiErrorMessage(error, 'No se pudo enviar el ticket. Inténtalo de nuevo.'),
      )
    }
  }

  return {
    values,
    errors,
    sent,
    submitting,
    setField,
    onSubmit,
    reset,
    buildPayload,
  }
}
