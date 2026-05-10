export function formatPeriod(startDate?: string | null, endDate?: string | null, isCurrent = false) {
  const start = formatDate(startDate)
  const end = isCurrent ? 'Present' : formatDate(endDate)
  return [start, end].filter(Boolean).join(' - ')
}

export function formatDate(value?: string | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' }).format(date)
}

export function toDateInput(value?: string | null) {
  return value ? value.slice(0, 10) : ''
}
