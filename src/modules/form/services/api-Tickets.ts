import { apiClient } from '@/shared'
import type { TicketFormPayload, TicketProblemaTipo } from '../types/types'

const SIA1_TIPO: TicketProblemaTipo = 'SIA 1'

type CreateTicketBody = {
  nombre: string
  correo: string
  tipo: TicketProblemaTipo
  descripcion: string
  fecha: string
  accesosRustDesk?: string
  codigoErrorSia?: string
}

function toTicketBody(payload: TicketFormPayload): CreateTicketBody {
  const body: CreateTicketBody = {
    nombre: payload.nombre,
    correo: payload.correo,
    tipo: payload.tipo,
    descripcion: payload.descripcion,
    fecha: payload.fecha,
  }

  if (payload.tipo === SIA1_TIPO) {
    body.accesosRustDesk = payload.accesosRustDesk ?? ''
    body.codigoErrorSia = payload.codigoErrorSia ?? ''
  }

  return body
}

function toTicketFormData(
  body: CreateTicketBody,
  capturas: File[],
): FormData {
  const formData = new FormData()
  formData.append('nombre', body.nombre)
  formData.append('correo', body.correo)
  formData.append('tipo', body.tipo)
  formData.append('descripcion', body.descripcion)
  formData.append('fecha', body.fecha)

  if (body.tipo === SIA1_TIPO) {
    formData.append('accesosRustDesk', body.accesosRustDesk ?? '')
    formData.append('codigoErrorSia', body.codigoErrorSia ?? '')
  }

  for (const file of capturas) {
    formData.append('capturas', file)
  }

  return formData
}

export async function createTicket(payload: TicketFormPayload): Promise<void> {
  const body = toTicketBody(payload)

  if (payload.capturas.length === 0) {
    await apiClient.post('/tickets', body)
    return
  }

  await apiClient.post('/tickets', toTicketFormData(body, payload.capturas), {
    timeout: 60_000,
  })
}
