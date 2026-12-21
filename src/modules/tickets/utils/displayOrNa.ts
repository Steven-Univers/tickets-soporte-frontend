export function displayOrNa(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : 'NA'
}
