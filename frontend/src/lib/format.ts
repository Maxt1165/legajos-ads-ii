export const number = (value: number) =>
  new Intl.NumberFormat('es-PE', { maximumFractionDigits: 20 }).format(value)
export const date = (value: string) =>
  new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Lima',
  }).format(new Date(value))
export const shortDate = (value: string) =>
  new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeZone: 'America/Lima',
  }).format(new Date(`${value}T12:00:00-05:00`))
