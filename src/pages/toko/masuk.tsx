import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { loginUser, type LoginPayload } from '../../api/auth'
import AuthSubmitButton from '../../components/auth/AuthSubmitButton'
import AuthTextField from '../../components/auth/AuthTextField'
import { emailRules } from '../../components/auth/authRules'
import BuyerAuthPage from '../../components/toko/BuyerAuthPage'
import { getApiErrorMessage, isNoResponse } from '../../lib/apiError'
import { getAccessToken, setAuthTokens } from '../../lib/authToken'
import { shopPageAfterLogin } from '../../lib/loginReturn'
import { BUYER_REGISTER_PATH } from '../../lib/publicPaths'

/** Sign in to order; any Luma account works, also the owner of another business */
export default function BuyerLogin() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const { control, handleSubmit, setError } = useForm<LoginPayload>({ defaultValues: { email: '', password: '' } })
  const login = useMutation({
    mutationFn: loginUser,
    onSuccess: ({ data }) => {
      setAuthTokens(data.access_token, data.refresh_token)
      navigate(shopPageAfterLogin(search), { replace: true })
    },
    onError: (error) =>
      setError('password', { type: 'server', message: isNoResponse(error) ? 'Server belum merespons. Silakan coba lagi.' : getApiErrorMessage(error) }),
  })

  if (getAccessToken() && login.isIdle) return <Navigate to={shopPageAfterLogin(search)} replace />

  return (
    <BuyerAuthPage title="Masuk untuk memesan" description="Akun Luma yang sudah ada juga bisa dipakai.">
      <form onSubmit={(event) => void handleSubmit((values) => login.mutate(values))(event)} noValidate className="flex flex-col gap-4">
        <AuthTextField control={control} name="email" label="Email" placeholder="Masukkan email Anda" type="email" rules={emailRules} />
        <AuthTextField control={control} name="password" label="Password" placeholder="Masukkan password Anda" isPassword rules={{ required: 'Password wajib diisi' }} />
        <Link to="/lupa-password" className="self-end text-[13px] font-semibold text-[#4350c4]">Lupa password?</Link>
        <AuthSubmitButton label="Masuk" isPending={login.isPending} />
        <p className="text-center text-sm text-[#5d6979]">
          Belum punya akun?{' '}
          <Link to={BUYER_REGISTER_PATH + search} className="font-semibold text-[#4350c4]">Daftar</Link>
        </p>
      </form>
    </BuyerAuthPage>
  )
}
