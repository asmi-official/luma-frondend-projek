import { api } from '../lib/axios'

export type ResetCodeResponse = {
  message: string
  data: {
    /** Seconds before another code may be requested */
    resend_after: number
    /** Seconds the code stays valid */
    expires_in: number
  }
}

export async function requestResetCode(email: string) {
  // The server answers after the mail server accepted the email, which can take longer than the default timeout
  const { data } = await api.post<ResetCodeResponse>('/password-resets', { email }, { timeout: 45000 })
  return data.data
}

export type VerifyResetCodePayload = { email: string; code: string }

export async function verifyResetCode(payload: VerifyResetCodePayload) {
  await api.post('/password-resets/verify', payload)
}

export type ResetPasswordPayload = VerifyResetCodePayload & { password: string }

export async function resetPassword(payload: ResetPasswordPayload) {
  await api.post('/password-resets/confirm', payload)
}
