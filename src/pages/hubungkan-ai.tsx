import Button from '@mui/material/Button'
import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useDecideMcpAuthorization, useMcpAuthorization, type McpAuthorization } from '../api/mcpConnections'
import logo from '../assets/logo.svg'
import McpAccessField from '../components/luma-ai/mcp/McpAccessField'
import { readOnlyAccess } from '../components/luma-ai/mcp/mcpAccess'
import { useAccess } from '../hooks/useAccess'
import DynamicLucideIcon from '../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../lib/apiError'
import { clearAuthTokens } from '../lib/authToken'
import { loginPathFrom } from '../lib/loginReturn'

const PERMISSIONS = [
  { icon: 'eye', text: 'Membaca data usahamu di semua cabang, seperti produk, stok, dan pengeluaran' },
  { icon: 'lock', text: 'Hanya mengubah data yang kamu pilih di bawah; bawaannya tidak ada' },
  { icon: 'unlink', text: 'Izinnya bisa kamu ganti atau putuskan kapan saja di menu Luma MCP' },
]

const buttonSx = { height: '44px', textTransform: 'none', borderRadius: '12px', fontWeight: 600, flex: 1 }

function Message({ children }: { children: ReactNode }) {
  return <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-sm leading-[1.5] text-[#c83e50]">{children}</p>
}

/** The app's name is whatever it calls itself; the address it sends the Owner back to is what can be trusted */
function AppAddress({ app }: { app: McpAuthorization }) {
  return (
    <div className="flex w-full items-start gap-3 rounded-xl border border-[#f1d8c5] bg-[#fff4e8] p-3 text-xs leading-[1.6] text-[#8a5a3a]">
      <DynamicLucideIcon name="shield-alert" size={18} className="mt-0.5 shrink-0" />
      <p className="min-w-0">
        {app.is_local ? (
          <>Aplikasi ini berjalan di <b>komputermu sendiri</b> ({app.redirect_host}). Izinkan hanya kalau kamu baru saja menyambungkannya.</>
        ) : (
          <>Setelah diizinkan, kamu dikembalikan ke <b className="break-all">{app.redirect_host}</b>. Izinkan hanya kalau itu alamat AI yang kamu pakai dan kamu sendiri yang memulainya.</>
        )}
      </p>
    </div>
  )
}

function Consent({ app, request }: { app: McpAuthorization; request: string }) {
  const { isOwner, isLoading } = useAccess()
  const [access, setAccess] = useState(() => readOnlyAccess(app.modules))
  const decide = useDecideMcpAuthorization()
  const isBusy = isLoading || decide.isPending || decide.isSuccess

  const answer = (allow: boolean) =>
    decide.mutate({ request, allow, ...(allow && { modules: access }) }, { onSuccess: ({ redirect_url }) => window.location.assign(redirect_url) })

  return (
    <>
      <div className="flex w-full flex-col gap-1">
        <h1 className="text-xl leading-[1.3] font-semibold break-words text-[#20242d]">Izinkan {app.client_name} membuka data usahamu?</h1>
        <p className="text-sm leading-[1.5] break-words text-[#6a7789]">Masuk sebagai {app.account_email}</p>
      </div>

      <ul className="flex w-full flex-col gap-3">
        {PERMISSIONS.map(({ icon, text }) => (
          <li key={icon} className="flex items-start gap-3 text-sm leading-[1.5] text-[#20242d]">
            <DynamicLucideIcon name={icon} size={18} className="mt-0.5 shrink-0 text-[#4e5bd6]" />
            {text}
          </li>
        ))}
      </ul>

      <McpAccessField modules={app.modules} value={access} onChange={setAccess} />

      <AppAddress app={app} />

      {!isLoading && !isOwner && <Message>Hanya Owner yang bisa menyambungkan AI. Masuk dengan akun Owner untuk melanjutkan.</Message>}
      {decide.isError && <Message>{getApiErrorMessage(decide.error)}</Message>}

      <div className="flex w-full gap-3">
        <Button variant="outlined" disabled={isBusy} onClick={() => answer(false)} sx={{ ...buttonSx, borderColor: '#4e5bd6', color: '#4e5bd6' }}>
          Tolak
        </Button>
        <Button
          variant="contained"
          disableElevation
          disabled={isBusy || !isOwner}
          onClick={() => answer(true)}
          sx={{ ...buttonSx, bgcolor: '#4e5bd6', '&:hover': { bgcolor: '#3f4bc0' } }}
        >
          {decide.isPending || decide.isSuccess ? 'Memproses...' : 'Izinkan'}
        </Button>
      </div>
    </>
  )
}

/** Opened by an AI app (Claude, ChatGPT) that wants to use the business's data through Luma MCP */
export default function ConnectAI() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const request = searchParams.get('request') ?? ''
  const { data: app, isLoading, isError, error } = useMcpAuthorization(request)

  const switchAccount = () => {
    clearAuthTokens()
    navigate(loginPathFrom(location), { replace: true })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc] p-4">
      <div className="flex w-full max-w-[460px] flex-col items-start gap-5 rounded-2xl border border-[#ebedf1] bg-white p-5 sm:p-7">
        <img src={logo} alt="Luma" className="h-8" />
        {isLoading && <p className="text-sm text-[#8f99a7]">Memuat permintaan...</p>}
        {isError && <Message>{getApiErrorMessage(error, 'Permintaan gagal dimuat. Ulangi dari aplikasi AI-mu.')}</Message>}
        {app && <Consent app={app} request={request} />}
        <button type="button" onClick={switchAccount} className="self-center text-sm font-semibold text-[#4e5bd6] hover:underline">
          Masuk dengan akun lain
        </button>
      </div>
    </main>
  )
}
