export function isLocalDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day
}

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseLocalDate(localDate: string): Date {
  const [year, month, day] = localDate.split('-').map(Number)
  return new Date(year, month - 1, day, 12)
}

export function addLocalDays(localDate: string, amount: number): string {
  const date = parseLocalDate(localDate)
  date.setDate(date.getDate() + amount)
  return localDateKey(date)
}

export function weekBounds(localDate: string): { weekStart: string, weekEnd: string } {
  const day = parseLocalDate(localDate).getDay()
  const daysSinceMonday = (day + 6) % 7
  const weekStart = addLocalDays(localDate, -daysSinceMonday)
  return { weekStart, weekEnd: addLocalDays(weekStart, 6) }
}
