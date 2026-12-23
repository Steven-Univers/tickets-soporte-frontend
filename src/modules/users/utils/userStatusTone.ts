import type { ToolbarOptionTone } from '@/shared'
import type { UserStatus } from '../types/types'

export const USER_STATUS_TONE: Record<UserStatus, ToolbarOptionTone> = {
  Activo: {
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400 hover:bg-emerald-100 hover:text-emerald-900',
    option: 'border-emerald-200 bg-white text-emerald-800 hover:border-emerald-400 hover:bg-emerald-50',
    optionSelected: 'border-emerald-600 bg-emerald-600 text-white',
  },
  Inactivo: {
    chip: 'border-rose-200 bg-rose-50 text-rose-800 hover:border-rose-400 hover:bg-rose-100 hover:text-rose-900',
    option: 'border-rose-200 bg-white text-rose-800 hover:border-rose-400 hover:bg-rose-50',
    optionSelected: 'border-rose-600 bg-rose-600 text-white',
  },
}

export function isUserStatus(value: string): value is UserStatus {
  return value in USER_STATUS_TONE
}
