import axios from 'axios'

export function shouldTryFallback(error: unknown) {
  if (!axios.isAxiosError(error)) return false
  const status = error.response?.status
  return status === 404 || status === 405
}

export function formatApiError(error: unknown) {
  if (!axios.isAxiosError(error)) return error

  const status = error.response?.status
  const data = error.response?.data
  if (isRecord(data)) {
    const title = readString(data, 'title')
    const detail = readString(data, 'detail')
    return `API request failed${status ? ` (${status})` : ''}: ${[title, detail].filter(Boolean).join(' - ')}`
  }

  return `API request failed${status ? ` (${status})` : ''}: ${error.message}`
}

export function readString(record: Record<string, unknown>, key: string) {
  const value = record[key]
  return typeof value === 'string' && value.length > 0 ? value : null
}

export function readNestedString(record: Record<string, unknown>, parentKey: string, key: string) {
  const parent = record[parentKey]
  return isRecord(parent) ? readString(parent, key) : null
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
