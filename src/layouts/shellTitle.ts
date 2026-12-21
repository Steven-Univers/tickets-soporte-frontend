import type { UIMatch } from 'react-router-dom'

export type ShellTitleOptions = {
  editingBitacora?: boolean
}

type TitleHandle = {
  title: string | ((ticketName?: string, options?: ShellTitleOptions) => string)
}

function isTitleHandle(handle: unknown): handle is TitleHandle {
  if (!handle || typeof handle !== 'object' || !('title' in handle)) return false
  const title = handle.title
  return typeof title === 'string' || typeof title === 'function'
}

export function shellTitle(
  matches: UIMatch[],
  ticketName?: string,
  options?: ShellTitleOptions,
) {
  for (let index = matches.length - 1; index >= 0; index -= 1) {
    const handle = matches[index]?.handle
    if (!isTitleHandle(handle)) continue
    return typeof handle.title === 'function'
      ? handle.title(ticketName, options)
      : handle.title
  }

  return 'Gestion de Tickets'
}
