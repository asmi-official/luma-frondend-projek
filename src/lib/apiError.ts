import { isAxiosError } from 'axios'

/** First field message, else the general message, from a failed API call */
export function getApiErrorMessage(error: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (!isAxiosError(error)) return fallback
  const data = error.response?.data as { message?: string; errors?: { message: string }[] } | undefined
  return data?.errors?.[0]?.message ?? data?.message ?? fallback
}
