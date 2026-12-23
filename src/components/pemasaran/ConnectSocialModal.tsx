import Dialog from '@mui/material/Dialog'
import { X } from 'lucide-react'
import type { SocialPlatformOption } from '../../pages/pemasaran/types'
import PlatformMark from './PlatformMark'

type ConnectSocialModalProps = {
  open: boolean
  platforms: SocialPlatformOption[]
  onClose: () => void
  /** undefined = the official sign-in for this platform is not available yet */
  onSelect?: (platform: SocialPlatformOption) => void
}

/**
 * Pick the platform to connect. A platform with can_connect opens its own sign-in page (OAuth);
 * any other one continues in SocialAccountFormDrawer (access token, or an account noted for manual upload).
 */
export default function ConnectSocialModal({ open, platforms, onClose, onSelect }: ConnectSocialModalProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      slotProps={{ paper: { sx: { borderRadius: '16px', width: '460px', maxWidth: 'calc(100vw - 32px)' } } }}
    >
      <div className="flex w-full flex-col items-start gap-5 p-4 sm:p-6">
        <div className="flex w-full items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-base leading-[1.4] font-semibold text-[#20242d]">Hubungkan Akun Sosial Media</p>
            <p className="text-xs leading-[1.4] text-[#8f99a7]">
              Pilih platform. Bila tersedia, kamu cukup login di halaman resmi platform itu. Luma tidak pernah
              meminta password akunmu.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]">
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        <div className="flex w-full flex-col gap-3">
          {platforms.map((platform) => (
            <button
              key={platform.id}
              type="button"
              disabled={!onSelect}
              onClick={() => onSelect?.(platform)}
              className="flex w-full items-center gap-3 rounded-xl border border-[#ebedf1] bg-white px-4 py-3 text-left hover:border-[#4e5bd6] hover:bg-[#f7f8fc] disabled:cursor-not-allowed disabled:hover:border-[#ebedf1] disabled:hover:bg-white"
            >
              <PlatformMark platform={platform} size={36} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm leading-[1.4] font-medium text-[#20242d]">{platform.value_param}</span>
                {platform.description && <span className="text-xs leading-[1.4] text-[#8f99a7]">{platform.description}</span>}
              </span>
              {!onSelect ? (
                <span className="shrink-0 rounded-xl border border-[#d9dde2] bg-[#f5f6f7] px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-[#8a929b]">
                  Segera tersedia
                </span>
              ) : (
                platform.can_connect && (
                  <span className="shrink-0 rounded-xl border border-[#c8e9d4] bg-[#e7f4ec] px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-[#149042]">
                    Login langsung
                  </span>
                )
              )}
            </button>
          ))}
        </div>
      </div>
    </Dialog>
  )
}
