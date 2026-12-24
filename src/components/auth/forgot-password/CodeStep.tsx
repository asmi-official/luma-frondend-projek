import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { requestResetCode, verifyResetCode } from '../../../api/passwordReset'
import { useCountdown } from '../../../hooks/useCountdown'
import { getApiErrorMessage } from '../../../lib/apiError'
import AuthSubmitButton from '../AuthSubmitButton'

const CODE_LENGTH = 6

type CodeStepProps = {
  email: string
  resendAfter: number
  onVerified: (code: string) => void
  onChangeEmail: () => void
}

export default function CodeStep({ email, resendAfter, onVerified, onChangeEmail }: CodeStepProps) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const { secondsLeft, restart } = useCountdown(resendAfter)

  const verify = useMutation({
    mutationFn: verifyResetCode,
    onSuccess: (_, payload) => onVerified(payload.code),
    onError: (err) => setError(getApiErrorMessage(err)),
  })
  const resend = useMutation({
    mutationFn: requestResetCode,
    onSuccess: ({ resend_after }) => {
      setCode('')
      setError(null)
      restart(resend_after)
    },
    onError: (err) => setError(getApiErrorMessage(err)),
  })

  const submit = () => {
    if (code.length < CODE_LENGTH) return setError(`Masukkan ${CODE_LENGTH} angka dari email`)
    verify.mutate({ email, code })
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="reset-code" className="text-[13px] font-medium text-[#20242d]">
          Kode OTP
        </label>
        <input
          id="reset-code"
          value={code}
          // Pasted codes may carry spaces
          onChange={(event) => {
            setCode(event.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))
            setError(null)
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          placeholder="000000"
          aria-invalid={!!error}
          aria-describedby={error ? 'reset-code-error' : undefined}
          className={`w-full rounded-xl border bg-white py-3 text-center text-2xl font-semibold tracking-[0.4em] text-[#20242d] outline-none placeholder:text-[#d5d8df] focus:border-[#4e5bd6] ${error ? 'border-[#d1293d]' : 'border-[#e9e9ea]'}`}
        />
        {error && (
          <p id="reset-code-error" role="alert" className="text-xs text-[#d1293d]">
            {error}
          </p>
        )}
        <p className="text-xs text-[#6a7789]">Berlaku 10 menit. Kalau tidak ada di kotak masuk, cek folder Spam.</p>
      </div>

      <AuthSubmitButton label="Lanjut" isPending={verify.isPending} />

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <button type="button" onClick={onChangeEmail} className="font-semibold text-[#4e5bd6] hover:underline">
          Ganti email
        </button>
        {secondsLeft > 0 ? (
          <span className="text-[#7b8499]">Kirim ulang dalam {secondsLeft} detik</span>
        ) : (
          <button
            type="button"
            onClick={() => resend.mutate(email)}
            disabled={resend.isPending}
            className="font-semibold text-[#4e5bd6] hover:underline disabled:opacity-60"
          >
            {resend.isPending ? 'Mengirim...' : 'Kirim ulang kode'}
          </button>
        )}
      </div>
    </form>
  )
}
