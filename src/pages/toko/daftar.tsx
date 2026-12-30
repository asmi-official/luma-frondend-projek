import Checkbox from '@mui/material/Checkbox'
import { useMutation } from '@tanstack/react-query'
import { Controller, useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { BUYER_ROLE, registerUser } from '../../api/auth'
import AuthSubmitButton from '../../components/auth/AuthSubmitButton'
import AuthTextField from '../../components/auth/AuthTextField'
import { emailRules } from '../../components/auth/authRules'
import BuyerAuthPage from '../../components/toko/BuyerAuthPage'
import { applyFieldErrors, isNoResponse } from '../../lib/apiError'
import { getAccessToken, setAuthTokens } from '../../lib/authToken'
import { shopPageAfterLogin } from '../../lib/loginReturn'
import { BUYER_LOGIN_PATH, PRIVACY_PATH, TERMS_PATH } from '../../lib/publicPaths'

type FormValues = { full_name: string; phone: string; email: string; password: string; agree: boolean }

const FIELDS = ['full_name', 'phone', 'email', 'password'] as const

/** Account of someone who orders in the online shop */
export default function BuyerRegister() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const { control, handleSubmit, setError, formState } = useForm<FormValues>({
    defaultValues: { full_name: '', phone: '', email: '', password: '', agree: false },
  })
  const register = useMutation({
    mutationFn: (values: FormValues) => registerUser({ ...values, phone: values.phone.replace(/\D/g, ''), role: BUYER_ROLE }),
    onSuccess: ({ data }) => {
      setAuthTokens(data.access_token, data.refresh_token)
      navigate(shopPageAfterLogin(search), { replace: true })
    },
    onError: (error) => {
      // The server may still finish the request, so the account can exist by now
      if (isNoResponse(error)) return setError('root', { message: 'Server belum merespons. Coba masuk dulu, akun Anda mungkin sudah jadi.' })
      const message = applyFieldErrors(error, (name, text) => {
        const field = FIELDS.find((known) => known === name)
        if (field) setError(field, { type: 'server', message: text })
        return Boolean(field)
      })
      if (message) setError('root', { message })
    },
  })

  if (getAccessToken() && register.isIdle) return <Navigate to={shopPageAfterLogin(search)} replace />

  return (
    <BuyerAuthPage title="Daftar sebagai pembeli" description="Satu akun untuk pesan ke semua supplier.">
      <form onSubmit={(event) => void handleSubmit((values) => register.mutate(values))(event)} noValidate className="flex flex-col gap-4">
        <AuthTextField control={control} name="full_name" label="Nama Lengkap" placeholder="Masukkan nama lengkap Anda" rules={{ required: 'Nama lengkap wajib diisi' }} />
        <AuthTextField
          control={control}
          name="phone"
          label="Nomor WhatsApp"
          placeholder="081234567890"
          type="tel"
          rules={{ required: 'Nomor WhatsApp wajib diisi', validate: (value) => /^\d{10,15}$/.test(String(value).replace(/[\s+-]/g, '')) || 'Nomor WhatsApp harus 10 sampai 15 angka' }}
        />
        <AuthTextField control={control} name="email" label="Email" placeholder="Masukkan email Anda" type="email" rules={emailRules} />
        <AuthTextField
          control={control}
          name="password"
          label="Password"
          placeholder="Minimal 8 karakter"
          isPassword
          rules={{ required: 'Password wajib diisi', minLength: { value: 8, message: 'Password minimal 8 karakter' } }}
        />
        <Controller
          control={control}
          name="agree"
          rules={{ required: 'Anda harus menyetujui Syarat & Ketentuan' }}
          render={({ field, fieldState }) => (
            <div>
              <label className="flex items-start gap-2.5 text-[13px] leading-5">
                <Checkbox checked={field.value} onChange={(event) => field.onChange(event.target.checked)} size="small" sx={{ p: 0, '&.Mui-checked': { color: '#4e5bd6' } }} />
                <span>
                  Saya setuju dengan <Link to={TERMS_PATH} target="_blank" className="font-semibold text-[#4350c4]">Syarat &amp; Ketentuan</Link> dan{' '}
                  <Link to={PRIVACY_PATH} target="_blank" className="font-semibold text-[#4350c4]">Kebijakan Privasi</Link>
                </span>
              </label>
              {fieldState.error && <p className="pt-1 text-xs text-[#d1293d]">{fieldState.error.message}</p>}
            </div>
          )}
        />
        {formState.errors.root && <p role="alert" className="text-sm text-[#d1293d]">{formState.errors.root.message}</p>}
        <AuthSubmitButton label="Daftar dan Lanjut Pesan" isPending={register.isPending} />
        <p className="text-center text-sm text-[#5d6979]">
          Sudah punya akun?{' '}
          <Link to={BUYER_LOGIN_PATH + search} className="font-semibold text-[#4350c4]">Masuk</Link>
        </p>
      </form>
    </BuyerAuthPage>
  )
}
