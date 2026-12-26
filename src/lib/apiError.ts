import { isAxiosError } from 'axios'

/** First field message, else the general message, from a failed API call */
export function getApiErrorMessage(error: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (!isAxiosError(error)) return fallback
  const data = error.response?.data as { message?: string; errors?: { message: string }[] } | undefined
  return data?.errors?.[0]?.message ?? data?.message ?? fallback
}

/** The server never answered: the wait ran out or the connection dropped */
export function isNoResponse(error: unknown) {
  return isAxiosError(error) && !error.response
}

/** The backend's marker for errors a screen explains in its own way, e.g. `ai_limit` */
export function getApiErrorCode(error: unknown) {
  return isAxiosError(error) ? (error.response?.data as { code?: string } | undefined)?.code : undefined
}

/**
 * Puts the messages of a failed save on their fields. Returns the message to show above the form when none of
 * them belongs to a field, else null.
 */
export function applyFieldErrors(error: unknown, showOnField: (field: string, message: string) => boolean) {
  const errors = isAxiosError(error)
    ? ((error.response?.data as { errors?: { field: string; message: string }[] } | undefined)?.errors ?? [])
    : []
  const shown = errors.map(({ field, message }) => showOnField(field, message))
  return shown.some(Boolean) ? null : getApiErrorMessage(error)
}
