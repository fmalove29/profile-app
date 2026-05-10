import { formatApiError, shouldTryFallback } from './api-error'

export async function requestOrNull<T>(
  request: (url: string) => Promise<{ data: T }>,
  urls: string[],
): Promise<T | null> {
  let lastError: unknown

  for (const url of urls) {
    try {
      const response = await request(url)
      return response.data
    } catch (error) {
      lastError = error
      if (!shouldTryFallback(error)) break
    }
  }

  if (import.meta.env.DEV) {
    console.warn(formatApiError(lastError))
  }
  return null
}
