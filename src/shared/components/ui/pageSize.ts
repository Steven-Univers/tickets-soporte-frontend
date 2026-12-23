const PAGE_SIZE_STEPS = [10, 20, 50, 100] as const

export type PageSizeOption = {
  id: 'all' | number
  label: string
}

/** Todos siempre. 10 desde 10 registros. El resto solo si hay más registros que ese tamaño. */
export function getPageSizeOptions(totalRows: number): PageSizeOption[] {
  const options: PageSizeOption[] = [{ id: 'all', label: 'Todos' }]

  for (const step of PAGE_SIZE_STEPS) {
    const available = step === 10 ? totalRows >= 10 : totalRows > step
    if (available) {
      options.push({ id: step, label: String(step) })
    }
  }

  return options
}

/** Menos de 10: Todos. Desde 10 registros, la página inicial muestra 10. */
export function defaultPageSizeMode(totalRows: number): 'all' | number {
  return totalRows >= 10 ? 10 : 'all'
}
