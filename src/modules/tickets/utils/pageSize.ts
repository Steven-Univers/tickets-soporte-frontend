const PAGE_SIZE_STEPS = [10, 20, 50, 100] as const

export type PageSizeOption = {
  id: 'all' | number
  label: string
}

/** Todos, y cada tamaño solo cuando hay más registros que ese tamaño. */
export function getPageSizeOptions(totalRows: number): PageSizeOption[] {
  const options: PageSizeOption[] = [{ id: 'all', label: 'Todos' }]

  for (const step of PAGE_SIZE_STEPS) {
    if (totalRows > step) {
      options.push({ id: step, label: String(step) })
    }
  }

  return options
}

/** Todos hasta 10 registros. A partir de 11, la página inicial muestra 10. */
export function defaultPageSizeMode(totalRows: number): 'all' | number {
  return totalRows > 10 ? 10 : 'all'
}
