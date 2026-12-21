import type { ManagedTicket, TicketBitacora, TicketTipo } from '../types/types'
import { TICKET_TIPOS } from '../types/types'

export type TipoStat = {
  tipo: TicketTipo
  total: number
}

export type UsuarioStat = {
  nombre: string
  total: number
  tipoHabitual: string
}

export type TecnicoStat = {
  nombre: string
  resueltos: number
}

export const EMPTY_DASHBOARD_STATS: DashboardStats = {
  total: 0,
  abiertos: 0,
  resueltos: 0,
  cancelados: 0,
  porTipo: [],
  tiposEmpatados: false,
  usuarios: [],
  usuariosEnElMaximo: 0,
  maxReportes: 0,
  tecnicos: [],
  tecnicoLider: null,
}

export type DashboardStats = {
  total: number
  abiertos: number
  resueltos: number
  cancelados: number
  porTipo: TipoStat[]
  tiposEmpatados: boolean
  usuarios: UsuarioStat[]
  usuariosEnElMaximo: number
  maxReportes: number
  tecnicos: TecnicoStat[]
  tecnicoLider: TecnicoStat | null
}

function tipoHabitual(tipos: TicketTipo[]) {
  const counts = new Map<TicketTipo, number>()
  for (const tipo of tipos) counts.set(tipo, (counts.get(tipo) ?? 0) + 1)

  let max = 0
  for (const total of counts.values()) max = Math.max(max, total)

  const leaders = TICKET_TIPOS.filter((tipo) => counts.get(tipo) === max)
  if (leaders.length === 0) return '—'
  if (leaders.length > 1) return 'Varios'
  return leaders[0] ?? '—'
}

export function buildDashboardStats(
  tickets: ManagedTicket[],
  bitacoras: Record<string, TicketBitacora>,
): DashboardStats {
  const total = tickets.length
  const abiertos = tickets.filter((ticket) => ticket.estado === 'Abierto').length
  const resueltos = tickets.filter((ticket) => ticket.estado === 'Resuelto').length
  const cancelados = tickets.filter((ticket) => ticket.estado === 'Cancelado').length
  const porTecnico = new Map<string, number>()

  for (const ticket of tickets) {
    if (ticket.estado !== 'Resuelto') continue
    const bitacora = bitacoras[ticket.id]
    const tecnico =
      bitacora?.tecnico.trim() || ticket.tecnicoAsignado?.trim() || 'Sin técnico'
    porTecnico.set(tecnico, (porTecnico.get(tecnico) ?? 0) + 1)
  }

  const porTipo = TICKET_TIPOS.map((tipo) => ({
    tipo,
    total: tickets.filter((ticket) => ticket.tipo === tipo).length,
  })).sort((left, right) => right.total - left.total || left.tipo.localeCompare(right.tipo, 'es'))

  const tipoMax = porTipo[0]?.total ?? 0
  const tiposEmpatados =
    porTipo.filter((item) => item.total === tipoMax && tipoMax > 0).length > 1

  const porUsuario = new Map<string, TicketTipo[]>()
  for (const ticket of tickets) {
    const current = porUsuario.get(ticket.nombre) ?? []
    current.push(ticket.tipo)
    porUsuario.set(ticket.nombre, current)
  }

  const usuariosTodos = [...porUsuario.entries()]
    .map(([nombre, tipos]) => ({
      nombre,
      total: tipos.length,
      tipoHabitual: tipoHabitual(tipos),
    }))
    .sort((left, right) => right.total - left.total || left.nombre.localeCompare(right.nombre, 'es'))

  const maxReportes = usuariosTodos[0]?.total ?? 0
  const usuariosEnElMaximo = usuariosTodos.filter(
    (usuario) => usuario.total === maxReportes && maxReportes > 0,
  ).length
  const usuarios = usuariosTodos.slice(0, 8)

  const tecnicos = [...porTecnico.entries()]
    .map(([nombre, resueltosTecnico]) => ({ nombre, resueltos: resueltosTecnico }))
    .sort((left, right) => right.resueltos - left.resueltos || left.nombre.localeCompare(right.nombre, 'es'))

  const maxResueltos = tecnicos[0]?.resueltos ?? 0
  const lideres = tecnicos.filter((tecnico) => tecnico.resueltos === maxResueltos)
  const tecnicoLider = lideres.length === 1 ? lideres[0] ?? null : null

  return {
    total,
    abiertos,
    resueltos,
    cancelados,
    porTipo,
    tiposEmpatados,
    usuarios,
    usuariosEnElMaximo,
    maxReportes,
    tecnicos,
    tecnicoLider,
  }
}
