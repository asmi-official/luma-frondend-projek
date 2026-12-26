import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Drawer from '@mui/material/Drawer'
import RFB from '@novnc/novnc'
import { useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  AI_CONNECTOR_QUERY_KEY,
  aiLoginScreenUrl,
  cancelAILogin,
  getAIConnectorErrorMessage,
  useAILogin,
  useStartAILogin,
  type AIAccount,
  type AIProvider,
} from '../../api/aiConnector'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'

export type AILoginTarget = {
  provider: AIProvider
  /** set = sign this account in again; otherwise a new account */
  account?: AIAccount
}

type AILoginDrawerProps = {
  target: AILoginTarget | null
  onClose: () => void
  /** the server saved the account; the drawer closes itself right after */
  onSaved: (account: AIAccount) => void
}

type Screen = 'connecting' | 'connected' | 'disconnected'

/**
 * Expected size of the sign-in browser's screen on the server (LOGIN_SCREEN_W/H of the middleware's
 * login browser; portrait, so sign-in pages show their one-column mobile layout). The real size is read
 * from the screen once it connects, so an older landscape login browser still fits.
 */
const DEFAULT_SCREEN = { width: 540, height: 960 }

/** How long the "saved" message stays before the drawer closes */
const CLOSE_AFTER_SAVE_MS = 1500

/**
 * Sign-in to the AI provider in a browser running on the middleware server, shown here over noVNC.
 * The server watches the window: as soon as the sign-in completes it saves the account and this drawer
 * closes itself. The account is the middleware's own, so it is connected on the middleware web too.
 */
export default function AILoginDrawer({ target, onClose, onSaved }: AILoginDrawerProps) {
  const queryClient = useQueryClient()
  const start = useStartAILogin()
  const login = start.data?.data
  const status = useAILogin(target ? login?.id : undefined)
  const state = status.data?.data.state ?? login?.state ?? 'waiting'
  const savedAccount = state === 'saved' ? status.data?.data.account : undefined
  const [screen, setScreen] = useState<Screen>('connecting')
  const [screenSize, setScreenSize] = useState(DEFAULT_SCREEN)
  const isLandscape = screenSize.width > screenSize.height
  const screenRef = useRef<HTMLDivElement>(null)
  // StrictMode runs effects twice: start one sign-in per opening, not two
  const startedRef = useRef(false)

  const begin = () => {
    if (!target) return
    setScreen('connecting')
    start.mutate(target.account ? { account_id: target.account.id } : { provider_id: target.provider.id })
  }

  useEffect(() => {
    if (!target) {
      startedRef.current = false
      return
    }
    if (startedRef.current) return
    startedRef.current = true
    begin()
    // start once per opening
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])

  // attach the remote screen once the server has opened the sign-in window
  useEffect(() => {
    if (!target || !login || !screenRef.current) return
    const rfb = new RFB(screenRef.current, aiLoginScreenUrl(login.vnc_path), { wsProtocols: ['binary'] })
    rfb.scaleViewport = true
    rfb.background = 'transparent'
    const onConnect = () => {
      setScreen('connected')
      // noVNC sizes its canvas to the server's screen before it reports "connect"
      const canvas = screenRef.current?.querySelector('canvas')
      if (canvas && canvas.width > 0 && canvas.height > 0) setScreenSize({ width: canvas.width, height: canvas.height })
    }
    const onDisconnect = () => setScreen('disconnected')
    rfb.addEventListener('connect', onConnect)
    rfb.addEventListener('disconnect', onDisconnect)
    return () => {
      rfb.removeEventListener('connect', onConnect)
      rfb.removeEventListener('disconnect', onDisconnect)
      rfb.disconnect()
    }
  }, [target, login])

  // saved by the server: refresh the page data, tell the page, then close
  useEffect(() => {
    if (!savedAccount) return
    queryClient.invalidateQueries({ queryKey: AI_CONNECTOR_QUERY_KEY })
    onSaved(savedAccount)
    const timer = setTimeout(() => {
      start.reset()
      onClose()
    }, CLOSE_AFTER_SAVE_MS)
    return () => clearTimeout(timer)
    // once per saved account
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedAccount?.id])

  const close = () => {
    // a sign-in already being saved is left to finish on the server
    if (login && state === 'waiting') cancelAILogin(login.id)
    start.reset()
    onClose()
  }

  const providerName = target?.provider.name ?? ''
  const title = target?.account ? `Login Ulang ${providerName}` : `Hubungkan ${providerName}`

  const overlay =
    state === 'saving' ? (
      <>
        <CircularProgress size={28} sx={{ color: '#fdfeff' }} />
        <p className="text-sm">Login terdeteksi, menyimpan akun...</p>
      </>
    ) : state === 'saved' ? (
      <>
        <span className="flex size-10 items-center justify-center rounded-full bg-[#e7f4ec] text-[#149042]">
          <DynamicLucideIcon name="check" size={22} />
        </span>
        <p className="text-sm">Akun {savedAccount?.name} terhubung. Menutup...</p>
      </>
    ) : screen === 'connecting' ? (
      <>
        <CircularProgress size={28} sx={{ color: '#fdfeff' }} />
        <p className="text-sm">Membuka halaman login...</p>
      </>
    ) : screen === 'disconnected' && state === 'waiting' ? (
      <p className="px-4 sm:px-6 text-center text-sm">Layar login terputus. Tutup lalu coba hubungkan lagi.</p>
    ) : null

  return (
    <Drawer
      anchor="right"
      open={target !== null}
      onClose={state === 'saving' ? undefined : close}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: {
          sx: {
            // a landscape screen needs room to stay readable; a portrait one fits a narrow drawer
            width: isLandscape ? '960px' : '520px',
            maxWidth: '100vw',
            boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)',
          },
        },
      }}
    >
      <div className="flex h-full w-full flex-col items-start bg-white">
        <div className="flex w-full shrink-0 items-center border-b border-[#e7e9ed] px-4 sm:px-6 py-[18px]">
          <p className="min-w-0 flex-1 text-base leading-[1.4] font-semibold text-[#20242d]">{title}</p>
          <button
            type="button"
            onClick={close}
            disabled={state === 'saving'}
            aria-label={`Tutup ${title.toLowerCase()}`}
            className="flex size-5 shrink-0 items-center justify-center text-[#6a7789] disabled:opacity-50"
          >
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-4 overflow-y-auto p-4 sm:p-6">
          {start.isError ? (
            <div className="flex w-full flex-col items-start gap-3">
              <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs leading-[1.4] text-[#c83e50]">
                {getAIConnectorErrorMessage(start.error, 'Halaman login gagal dibuka. Silakan coba lagi.')}
              </p>
            </div>
          ) : (
            <>
              <p className="w-full text-sm leading-[1.4] text-[#6a7789]">
                Masuk dengan email dan password akun Google-mu di layar bawah ini. Begitu berhasil, akun{' '}
                <span className="font-semibold text-[#20242d]">tersimpan otomatis</span> dan jendela ini menutup sendiri.
              </p>

              <div
                className="relative w-full max-w-full overflow-hidden rounded-xl bg-[#20242d]"
                style={{
                  aspectRatio: `${screenSize.width} / ${screenSize.height}`,
                  // portrait: as tall as the drawer allows; landscape: as wide as the drawer
                  maxHeight: 'calc(100vh - 240px)',
                  width: isLandscape ? '100%' : 'auto',
                  height: isLandscape ? 'auto' : 'calc(100vh - 240px)',
                }}
              >
                <div ref={screenRef} className="h-full w-full" />
                {overlay && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#20242d]/80 text-[#fdfeff]">
                    {overlay}
                  </div>
                )}
              </div>

              {state === 'failed' && (
                <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs leading-[1.4] text-[#c83e50]">
                  {status.data?.data.error || 'Akun gagal disimpan. Silakan coba lagi.'}
                </p>
              )}
            </>
          )}
        </div>

        <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-[#e7e9ed] px-4 sm:px-6 py-4 [&>*]:flex-1 sm:[&>*]:flex-none">
          <Button
            type="button"
            variant="outlined"
            onClick={close}
            disabled={state === 'saving'}
            sx={{
              height: '36px',
              px: '16px',
              textTransform: 'none',
              borderRadius: '8px',
              borderColor: '#4e5bd6',
              color: '#4e5bd6',
              bgcolor: '#fdfeff',
              fontWeight: 600,
              '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
            }}
          >
            {state === 'waiting' && !start.isError ? 'Batal' : 'Tutup'}
          </Button>
          {(start.isError || state === 'failed') && (
            <Button
              type="button"
              variant="contained"
              onClick={() => {
                start.reset()
                begin()
              }}
              sx={{
                height: '36px',
                px: '16px',
                bgcolor: '#4e5bd6',
                color: '#fdfeff',
                textTransform: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                boxShadow: 'none',
                '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
              }}
            >
              Coba Lagi
            </Button>
          )}
        </div>
      </div>
    </Drawer>
  )
}
