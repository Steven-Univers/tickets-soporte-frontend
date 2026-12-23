import { useMemo } from 'react'
import {
  queryOptions,
  useQueries,
  useQuery,
  type UseQueryResult,
} from '@tanstack/react-query'
import { getQueryErrorMessage, queryClient } from '@/shared'
import { retroQueryKeys, ticketQueryKeys } from './queryKeys'
import { listRetroalimentaciones } from './services/retroalimentaciones'
import {
  getBitacoraAdjuntoBlob,
  getMyTicket,
  getTicketAdjuntoBlob,
  listBitacoras,
  listMyTickets,
  listTickets,
} from './services/tickets'
import type {
  ClienteRetro,
  ManagedTicket,
  TicketAdjunto,
  TicketBitacora,
  TicketTipo,
} from './types/types'

const EMPTY_TICKETS: ManagedTicket[] = []
const EMPTY_RETROS: ClienteRetro[] = []
const EMPTY_BITACORAS: Record<string, TicketBitacora> = {}
const MAX_GALLERY_IMAGES = 15

export type TicketsDataNeeds = {
  tickets?: boolean
  mine?: boolean
  bitacoras?: boolean
  bitacoraTicketId?: string
  retros?: boolean
}

export const ticketsListQuery = queryOptions({
  queryKey: ticketQueryKeys.list(),
  queryFn: listTickets,
})

export const myTicketsListQuery = queryOptions({
  queryKey: ticketQueryKeys.mine(),
  queryFn: listMyTickets,
})

export function myTicketQuery(ticketId: string) {
  return queryOptions({
    queryKey: ticketQueryKeys.mineDetail(ticketId),
    queryFn: () => getMyTicket(ticketId),
  })
}

export const retrosListQuery = queryOptions({
  queryKey: retroQueryKeys.list(),
  queryFn: listRetroalimentaciones,
})

export function bitacorasQuery(ticketId: string) {
  return queryOptions({
    queryKey: ticketQueryKeys.bitacoras(ticketId),
    queryFn: () => listBitacoras(ticketId),
  })
}

function latestBitacora(history: TicketBitacora[] | undefined) {
  return history?.at(-1)
}

function overlayTicketEstado(
  tickets: ManagedTicket[],
  bitacoras: Record<string, TicketBitacora>,
) {
  return tickets.map((ticket) => {
    const current = bitacoras[ticket.id]
    return current ? { ...ticket, estado: current.estatus } : ticket
  })
}

function bitacorasFromResults(
  ticketIds: string[],
  results: Array<UseQueryResult<TicketBitacora[], Error>>,
) {
  const bitacoras: Record<string, TicketBitacora> = {}
  ticketIds.forEach((ticketId, index) => {
    const current = latestBitacora(results[index]?.data)
    if (current) bitacoras[ticketId] = current
  })
  return bitacoras
}

function firstQueryError(
  errors: Array<unknown>,
  fallback: string,
): string | undefined {
  for (const error of errors) {
    const message = getQueryErrorMessage(error, fallback)
    if (message) return message
  }
  return undefined
}

export function useTicketsQuery(enabled = true) {
  return useQuery({
    ...ticketsListQuery,
    enabled,
  })
}

export function useMyTicketsQuery(enabled = true) {
  return useQuery({
    ...myTicketsListQuery,
    enabled,
  })
}

export function useManagedTickets(enabled = true) {
  const ticketsQuery = useTicketsQuery(enabled)
  const tickets = ticketsQuery.data ?? EMPTY_TICKETS
  const ticketIds = tickets.map((ticket) => ticket.id)
  const observed = useQueries({
    queries: ticketIds.map((ticketId) => ({
      ...bitacorasQuery(ticketId),
      enabled: false,
    })),
  })
  const overlayKey = observed
    .map((query) => `${query.dataUpdatedAt}:${latestBitacora(query.data)?.estatus ?? ''}`)
    .join('|')

  return useMemo(
    () => overlayTicketEstado(tickets, bitacorasFromResults(ticketIds, observed)),
    // overlayKey cambia cuando una bitácora en caché actualiza el estatus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [overlayKey, tickets],
  )
}

export function useManagedTicket(id: string | undefined, enabled = true) {
  const list = useManagedTickets(enabled)
  if (!id) return undefined
  return list.find((ticket) => ticket.id === id)
}

export function useManagedMyTickets() {
  const ticketsQuery = useMyTicketsQuery()
  return ticketsQuery.data ?? EMPTY_TICKETS
}

export function useMyTicketDetail(id: string | undefined) {
  return useQuery({
    ...myTicketQuery(id ?? ''),
    enabled: Boolean(id),
  })
}

export function useManagedMyTicket(id: string | undefined) {
  return useMyTicketDetail(id).data
}

export function useTicketBitacoras() {
  const ticketsQuery = useTicketsQuery()
  const tickets = ticketsQuery.data ?? EMPTY_TICKETS
  const ticketIds = tickets.map((ticket) => ticket.id)
  const results = useQueries({
    queries: ticketIds.map((ticketId) => bitacorasQuery(ticketId)),
  })
  const mapKey = results.map((query) => query.dataUpdatedAt).join(',')
  const ticketIdsKey = ticketIds.join(',')

  return useMemo(() => {
    if (ticketIds.length === 0) return EMPTY_BITACORAS
    return bitacorasFromResults(ticketIds, results)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapKey, ticketIdsKey])
}

export function useTicketBitacora(ticketId: string | undefined) {
  const query = useQuery({
    ...bitacorasQuery(ticketId ?? ''),
    enabled: Boolean(ticketId),
  })
  return latestBitacora(query.data)
}

export function useClienteRetros() {
  const query = useQuery(retrosListQuery)
  return query.data ?? EMPTY_RETROS
}

export function useClienteRetro(ticketId: string | undefined) {
  const list = useClienteRetros()
  if (!ticketId) return undefined
  return list.find((retro) => retro.ticketId === ticketId)
}

export function useEnsureTicketsData(needs: TicketsDataNeeds) {
  const mineNeeded = Boolean(needs.mine)
  const ticketsNeeded = Boolean(
    needs.tickets || needs.bitacoras || needs.bitacoraTicketId,
  )
  const ticketsQuery = useTicketsQuery(ticketsNeeded)
  const myTicketsQuery = useMyTicketsQuery(mineNeeded)
  const tickets = ticketsNeeded
    ? (ticketsQuery.data ?? EMPTY_TICKETS)
    : (myTicketsQuery.data ?? EMPTY_TICKETS)
  const ticketIds = tickets.map((ticket) => ticket.id)

  const allBitacoras = useQueries({
    queries: needs.bitacoras
      ? ticketIds.map((ticketId) => bitacorasQuery(ticketId))
      : [],
  })

  const singleBitacora = useQuery({
    ...bitacorasQuery(needs.bitacoraTicketId ?? ''),
    enabled: Boolean(needs.bitacoraTicketId) && !needs.bitacoras,
  })

  const retrosQuery = useQuery({
    ...retrosListQuery,
    enabled: Boolean(needs.retros),
  })

  const bitacorasLoading = needs.bitacoras
    ? ticketsQuery.isSuccess && allBitacoras.some((query) => query.isLoading)
    : Boolean(needs.bitacoraTicketId) && singleBitacora.isLoading

  const loading =
    (ticketsNeeded && ticketsQuery.isLoading) ||
    (mineNeeded && myTicketsQuery.isLoading) ||
    bitacorasLoading ||
    (Boolean(needs.retros) && retrosQuery.isLoading)

  const error = firstQueryError(
    [
      ticketsNeeded ? ticketsQuery.error : undefined,
      mineNeeded ? myTicketsQuery.error : undefined,
      needs.bitacoras
        ? allBitacoras.find((query) => query.error)?.error
        : undefined,
      needs.bitacoraTicketId && !needs.bitacoras
        ? singleBitacora.error
        : undefined,
      needs.retros ? retrosQuery.error : undefined,
    ],
    'No se pudieron cargar los datos',
  )

  return { loading, error }
}

export function useTicketGalleryImages(
  ticketId: string,
  adjuntos: TicketAdjunto[],
  bitacoraId?: number,
) {
  const captures = adjuntos.slice(0, MAX_GALLERY_IMAGES)
  const results = useQueries({
    queries: captures.map((adjunto) => ({
      queryKey: bitacoraId
        ? ticketQueryKeys.bitacoraAdjunto(ticketId, bitacoraId, adjunto.id)
        : ticketQueryKeys.adjunto(ticketId, adjunto.id),
      queryFn: () =>
        bitacoraId
          ? getBitacoraAdjuntoBlob(ticketId, bitacoraId, adjunto.id)
          : getTicketAdjuntoBlob(ticketId, adjunto.id),
      staleTime: Infinity,
    })),
  })

  const loading = captures.length > 0 && results.some((query) => query.isLoading)
  const failed = results.some((query) => query.isError)
  const blobKey = results.map((query) => query.dataUpdatedAt).join(',')
  const blobs = useMemo(
    () => results.map((query) => query.data),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [blobKey],
  )

  return { blobs, loading, failed, count: captures.length }
}

export function updateTicketTipo(id: string, tipo: TicketTipo) {
  queryClient.setQueryData<ManagedTicket[]>(ticketQueryKeys.list(), (current) => {
    if (!current) return current
    return current.map((ticket) =>
      ticket.id === id ? { ...ticket, tipo } : ticket,
    )
  })
}

