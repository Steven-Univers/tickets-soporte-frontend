import { useState, type FormEvent } from 'react'
import { showErrorToast } from '@/shared'
import type { TicketFormValues } from '../types/types'
import {
  sanitizeDescripcion,
  sanitizeNombre,
  toBackendNombre,
  todayIsoDate,
} from '../utils/sanitize'
import {
  confirmSendTicket,
  showTicketSentAlert,
} from '../utils/submitAlerts'

const initialValues: TicketFormValues = {
  nombre: '',
  fecha: todayIsoDate(),
  descripcion: '',
  capturas: [],
}

export type TicketFormPayload = {
  nombre: string
  fecha: string
  descripcion: string
  capturas: File[]
}

export type TicketFormErrors = Partial<
  Record<'nombre' | 'fecha' | 'descripcion', string>
>

export function useTicketForm() {
  const [values, setValues] = useState<TicketFormValues>(initialValues)
  const [errors, setErrors] = useState<TicketFormErrors>({})
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const setField = <K extends keyof TicketFormValues>(
    key: K,
    value: TicketFormValues[K],
  ) => {
    setSent(false)

    let nextValue = value
    if (key === 'nombre' && typeof value === 'string') {
      nextValue = sanitizeNombre(value) as TicketFormValues[K]
    }
    if (key === 'descripcion' && typeof value === 'string') {
      nextValue = sanitizeDescripcion(value) as TicketFormValues[K]
    }

    setValues((current) => ({ ...current, [key]: nextValue }))
    setErrors((current) => {
      if (!(key in current)) return current
      const next = { ...current }
      delete next[key as keyof TicketFormErrors]
      return next
    })
  }

  const buildPayload = (): TicketFormPayload => ({
    nombre: toBackendNombre(values.nombre),
    fecha: values.fecha,
    descripcion: sanitizeDescripcion(values.descripcion).trim(),
    capturas: values.capturas,
  })

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const payload = buildPayload()
    const nextErrors: TicketFormErrors = {}

    if (!payload.nombre) {
      nextErrors.nombre = 'El Nombre es obligatorio'
    }
    if (!payload.fecha) {
      nextErrors.fecha = 'La Fecha es obligatoria'
    }
    if (!payload.descripcion) {
      nextErrors.descripcion = 'La Descripción del problema es obligatoria'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      showErrorToast('Completa los campos obligatorios')
      return
    }

    setErrors({})

    const confirmed = await confirmSendTicket()
    if (!confirmed) return

    setSubmitting(true)
    try {
      // Vista independiente: por ahora solo confirma el envío local.
      void payload
      setSent(true)
      await showTicketSentAlert()
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setValues({ ...initialValues, fecha: todayIsoDate() })
    setErrors({})
    setSent(false)
    setSubmitting(false)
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
