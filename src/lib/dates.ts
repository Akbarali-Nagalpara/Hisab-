const twoDigits = (value: number) => String(value).padStart(2, '0')

export function localDate(date = new Date()): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`
}

export function dateAtNoon(value: string): Date {
  return new Date(`${value}T12:00:00`)
}

export function isLocalDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = dateAtNoon(value)
  return Number.isFinite(date.valueOf()) && localDate(date) === value
}

export function displayDate(value: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-IN', options).format(dateAtNoon(value))
}

export function monthLabel(month: string): string {
  return displayDate(`${month}-01`, { month: 'long', year: 'numeric' })
}

/** The month `step` months away from a yyyy-mm month. */
export function shiftMonth(month: string, step: number): string {
  const date = dateAtNoon(`${month}-01`)
  date.setMonth(date.getMonth() + step)
  return localDate(date).slice(0, 7)
}
