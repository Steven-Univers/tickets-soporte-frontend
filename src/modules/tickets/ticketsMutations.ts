import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { retroQueryKeys, ticketQueryKeys } from './queryKeys'
import {
  getEncuestaPublica,
  sendTicketEncuesta,
  submitEncuestaPublica,
} from './services/retroalimentaciones'
import { createBitacora, type CreateBitacoraPayload } from './services/tickets'
import type {
  EncuestaRespuesta,
  ManagedTicket,
  TicketBitacora,
} from './types/types'

function mergeBitacora(
  created: TicketBitacora,
  previous: TicketBitacora | undefined,
): TicketBitacora {
  return {
    ...created,
    encuestaCorreo: created.encuestaCorreo ?? previous?.encuestaCorreo,
    comentarioEncuesta:
      created.comentarioEncuesta ?? previous?.comentarioEncuesta,
    encuestaEnviadaEn: created.encuestaEnviadaEn ?? previous?.encuestaEnviadaEn,
    encuestaRespondida:
      created.encuestaRespondida ?? previous?.encuestaRespondida,
    puedeEnviarEncuesta:
      created.puedeEnviarEncuesta ?? previous?.puedeEnviarEncuesta,
  }
}

export function useSaveTicketBitacora() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateBitacoraPayload) => createBitacora(payload),
    onSuccess: (created, payload) => {
      queryClient.setQueryData<TicketBitacora[]>(
        ticketQueryKeys.bitacoras(payload.ticketId),
        (current = []) => {
          const previous = current.at(-1)
          return [...current, mergeBitacora(created, previous)]
        },
      )

      queryClient.setQueryData<ManagedTicket[]>(
        ticketQueryKeys.list(),
        (current) => {
          if (!current) return current
          return current.map((ticket) =>
            ticket.id === payload.ticketId
              ? {
                  ...ticket,
                  estado: created.estatus,
                  tecnicoAsignado: created.tecnico || ticket.tecnicoAsignado,
                }
              : ticket,
          )
        },
      )

      void queryClient.invalidateQueries({ queryKey: ticketQueryKeys.all })
    },
  })
}

export function useSendEncuestaTicket() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      ticketId,
      comentario,
    }: {
      ticketId: string
      comentario: string
    }) => {
      const nota = comentario.trim()
      if (!nota) {
        throw new Error('El comentario es obligatorio')
      }
      return sendTicketEncuesta(ticketId, nota)
    },
    onSuccess: (enviada, { ticketId }) => {
      queryClient.setQueryData<TicketBitacora[]>(
        ticketQueryKeys.bitacoras(ticketId),
        (current = []) => {
          const previous = current.at(-1)
          if (!previous) return current
          return [
            ...current.slice(0, -1),
            {
              ...previous,
              encuestaCorreo: enviada.encuestaCorreo,
              comentarioEncuesta: enviada.comentarioTecnico,
              encuestaEnviadaEn: enviada.enviadoEn,
              encuestaRespondida: false,
              puedeEnviarEncuesta: false,
            },
          ]
        },
      )

      void queryClient.invalidateQueries({
        queryKey: ticketQueryKeys.bitacoras(ticketId),
      })
      void queryClient.invalidateQueries({ queryKey: retroQueryKeys.all })
    },
  })
}

export function useEncuestaPublicaQuery(token: string) {
  return useQuery({
    queryKey: retroQueryKeys.encuesta(token),
    queryFn: () => getEncuestaPublica(token),
    enabled: Boolean(token),
    retry: false,
  })
}

export function useSubmitEncuestaPublica() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      token,
      respuesta,
    }: {
      token: string
      respuesta: EncuestaRespuesta
    }) => submitEncuestaPublica(token, respuesta),
    onSuccess: (_data, { token }) => {
      void queryClient.invalidateQueries({
        queryKey: retroQueryKeys.encuesta(token),
      })
      void queryClient.invalidateQueries({ queryKey: retroQueryKeys.all })
    },
  })
}
