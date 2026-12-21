import { buildDashboardStats, type DashboardStats } from '../utils/dashboardStats'
import type { ManagedTicket, TicketBitacora } from '../types/types'

type DashboardInput = {
  tickets: ManagedTicket[]
  bitacoras: Record<string, TicketBitacora>
}

type DashboardRequest = {
  id: string
  input: DashboardInput
}

const scope = globalThis as unknown as {
  onmessage: ((event: MessageEvent<DashboardRequest>) => void) | null
  postMessage: (message: { id: string; result: DashboardStats }) => void
}

scope.onmessage = (event) => {
  const result = buildDashboardStats(event.data.input.tickets, event.data.input.bitacoras)
  scope.postMessage({ id: event.data.id, result })
}
