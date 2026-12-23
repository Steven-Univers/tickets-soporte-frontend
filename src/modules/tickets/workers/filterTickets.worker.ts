import {
  filterGestionTickets,
  filterRetroRows,
  type RetroFilterInput,
  type RetroFilterResult,
  type TicketFilterInput,
  type TicketFilterResult,
} from '../utils/filterTickets'

type FilterRequest = {
  id: string
  input:
    | (TicketFilterInput & { kind: 'gestion' })
    | (RetroFilterInput & { kind: 'retro' })
}

const scope = globalThis as unknown as {
  onmessage: ((event: MessageEvent<FilterRequest>) => void) | null
  postMessage: (message: {
    id: string
    result: TicketFilterResult | RetroFilterResult
  }) => void
}

scope.onmessage = (event) => {
  const result =
    event.data.input.kind === 'gestion'
      ? filterGestionTickets(event.data.input)
      : filterRetroRows(event.data.input)

  scope.postMessage({ id: event.data.id, result })
}
