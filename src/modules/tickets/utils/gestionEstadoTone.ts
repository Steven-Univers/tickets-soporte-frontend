import type { GestionEstado } from '../types/types'

export type GestionEstadoTone = {
  badge: string
  icon: string
  chip: string
  option: string
  optionSelected: string
}

export const GESTION_ESTADO_TONE: Record<GestionEstado, GestionEstadoTone> = {
  Abierto: {
    badge: 'border-violet-200 bg-violet-50 text-violet-800',
    icon: 'text-violet-600',
    chip: 'border-violet-200 bg-violet-50 text-violet-800 hover:border-violet-400 hover:bg-violet-100 hover:text-violet-900',
    option: 'border-violet-200 bg-white text-violet-800 hover:border-violet-400 hover:bg-violet-50',
    optionSelected: 'border-violet-600 bg-violet-600 text-white',
  },
  Pendiente: {
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    icon: 'text-amber-600',
    chip: 'border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-400 hover:bg-amber-100 hover:text-amber-900',
    option: 'border-amber-200 bg-white text-amber-800 hover:border-amber-400 hover:bg-amber-50',
    optionSelected: 'border-amber-500 bg-amber-500 text-white',
  },
  Resuelto: {
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: 'text-emerald-600',
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400 hover:bg-emerald-100 hover:text-emerald-900',
    option: 'border-emerald-200 bg-white text-emerald-800 hover:border-emerald-400 hover:bg-emerald-50',
    optionSelected: 'border-emerald-600 bg-emerald-600 text-white',
  },
  Cancelado: {
    badge: 'border-rose-200 bg-rose-50 text-rose-800',
    icon: 'text-rose-600',
    chip: 'border-rose-200 bg-rose-50 text-rose-800 hover:border-rose-400 hover:bg-rose-100 hover:text-rose-900',
    option: 'border-rose-200 bg-white text-rose-800 hover:border-rose-400 hover:bg-rose-50',
    optionSelected: 'border-rose-600 bg-rose-600 text-white',
  },
}

export function isGestionEstado(value: string): value is GestionEstado {
  return value in GESTION_ESTADO_TONE
}
