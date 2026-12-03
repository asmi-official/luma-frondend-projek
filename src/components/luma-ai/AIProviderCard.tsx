import Button from '@mui/material/Button'
import type { AIAccount, AIAccountStatus, AIConnection } from '../../api/aiConnector'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { formatLastUpdated } from '../../utils/relativeTime'
import ActionMenu from '../global/ActionMenu'

type BadgeTone = 'success' | 'neutral' | 'danger'

const BADGE_STYLES: Record<BadgeTone, { bg: string; border: string; text: string }> = {
  success: { bg: '#e7f4ec', border: '#c8e9d4', text: '#149042' },
  neutral: { bg: '#f5f6f7', border: '#d9dde2', text: '#8a929b' },
  danger: { bg: '#fdedef', border: '#f2c7ce', text: '#c83e50' },
}

function StatusBadge({ tone, label }: { tone: BadgeTone; label: string }) {
  const style = BADGE_STYLES[tone]
  return (
    <span
      className="rounded-xl border px-3 py-1 text-xs leading-[1.4] font-medium whitespace-nowrap"
      style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
    >
      {label}
    </span>
  )
}

const ACCOUNT_STATUS: Record<AIAccountStatus, { tone: BadgeTone; label: string }> = {
  ok: { tone: 'success', label: 'Terhubung' },
  unchecked: { tone: 'neutral', label: 'Belum dicek' },
  needs_login: { tone: 'danger', label: 'Perlu login ulang' },
  error: { tone: 'danger', label: 'Bermasalah' },
}

const needsLogin = (account: AIAccount) => account.status === 'needs_login' || account.status === 'error'

/** The provider's overall state, from its accounts */
function providerStatus(accounts: AIAccount[]): { tone: BadgeTone; label: string } {
  if (accounts.some((account) => account.enabled && account.status === 'ok')) return ACCOUNT_STATUS.ok
  if (accounts.some(needsLogin)) return ACCOUNT_STATUS.needs_login
  return { tone: 'neutral', label: 'Belum terhubung' }
}

const CAPABILITIES = [
  { key: 'text', label: 'Teks', icon: 'message-square-text' },
  { key: 'image', label: 'Gambar', icon: 'image' },
  { key: 'video', label: 'Video', icon: 'clapperboard' },
] as const

const primaryButtonSx = {
  height: '36px',
  px: '16px',
  flexShrink: 0,
  bgcolor: '#4e5bd6',
  color: '#fdfeff',
  textTransform: 'none',
  borderRadius: '8px',
  fontWeight: 600,
  boxShadow: 'none',
  '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
} as const

const outlinedButtonSx = {
  height: '36px',
  px: '16px',
  flexShrink: 0,
  textTransform: 'none',
  borderRadius: '8px',
  borderColor: '#4e5bd6',
  color: '#4e5bd6',
  bgcolor: '#fdfeff',
  fontWeight: 600,
  '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
} as const

function usageText(account: AIAccount) {
  const parts = [`${account.chats} teks`, `${account.images} gambar`, `${account.videos} video`]
  const lastUsed = account.last_used_at ? `terakhir dipakai ${formatLastUpdated(account.last_used_at).toLowerCase()}` : 'belum pernah dipakai'
  return `${parts.join(' · ')} · ${lastUsed}`
}

type AccountRowProps = {
  account: AIAccount
  isMenuOpen: boolean
  isChecking: boolean
  onToggleMenu: () => void
  onCheck: () => void
  onRelogin: () => void
  onDisconnect: () => void
}

function AccountRow({ account, isMenuOpen, isChecking, onToggleMenu, onCheck, onRelogin, onDisconnect }: AccountRowProps) {
  const status = account.enabled ? ACCOUNT_STATUS[account.status] : { tone: 'neutral' as const, label: 'Nonaktif' }

  return (
    <div className="flex w-full items-center gap-3 border-t border-[#ebedf1] px-4 py-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#d9ddfc]">
        <span className="text-[13px] font-bold text-[#4e5bd6]">{account.name.charAt(0).toUpperCase()}</span>
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <p className="truncate text-sm leading-[1.4] font-medium text-[#20242d]">{account.name}</p>
          {isChecking ? <StatusBadge tone="neutral" label="Mengecek..." /> : <StatusBadge {...status} />}
        </div>
        <p className="text-xs leading-[1.4] text-[#8f99a7]">{usageText(account)}</p>
        {needsLogin(account) && account.last_error && (
          <p className="text-xs leading-[1.4] text-[#c83e50]">{account.last_error}</p>
        )}
      </div>

      {needsLogin(account) && (
        <Button type="button" variant="outlined" onClick={onRelogin} sx={{ ...outlinedButtonSx, display: { xs: 'none', sm: 'inline-flex' } }}>
          Login Ulang
        </Button>
      )}

      <ActionMenu
        isOpen={isMenuOpen}
        onToggle={onToggleMenu}
        ariaLabel={`Aksi akun ${account.name}`}
        items={[
          { label: 'Cek Sesi', icon: <DynamicLucideIcon name="refresh-cw" size={16} />, onClick: onCheck },
          { label: 'Login Ulang', icon: <DynamicLucideIcon name="log-in" size={16} />, onClick: onRelogin },
          { label: 'Putuskan', icon: <DynamicLucideIcon name="unlink" size={16} />, onClick: onDisconnect, destructive: true },
        ]}
      />
    </div>
  )
}

type AIProviderCardProps = {
  connection: AIConnection
  /** the sign-in browser on the server is running */
  loginAvailable: boolean
  openMenuId: string | null
  checkingId: string | null
  onToggleMenu: (accountId: string) => void
  onConnect: () => void
  onCheck: (account: AIAccount) => void
  onRelogin: (account: AIAccount) => void
  onDisconnect: (account: AIAccount) => void
}

export default function AIProviderCard({
  connection,
  loginAvailable,
  openMenuId,
  checkingId,
  onToggleMenu,
  onConnect,
  onCheck,
  onRelogin,
  onDisconnect,
}: AIProviderCardProps) {
  const { provider, accounts } = connection
  const info = provider.driver_info
  const status = providerStatus(accounts)
  const hasAccounts = accounts.length > 0

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-[#ebedf1] bg-white">
      <div className="flex w-full flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#edeffb]">
            <DynamicLucideIcon name="sparkles" size={22} className="text-[#4e5bd6]" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-base leading-[1.4] font-semibold text-[#20242d]">{provider.name}</p>
              <StatusBadge {...status} />
            </div>
            <p className="text-xs leading-[1.4] text-[#8f99a7]">
              Login sekali dengan akunmu. Teks, gambar, dan video promosi dibuat memakai kuota akun {provider.name}-mu.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {CAPABILITIES.filter((capability) => info[capability.key]).map((capability) => (
                <span
                  key={capability.key}
                  className="flex items-center gap-1 rounded-lg bg-[#f7f8fc] px-2 py-1 text-xs leading-[1.4] font-medium text-[#6a7789]"
                >
                  <DynamicLucideIcon name={capability.icon} size={14} />
                  {capability.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-1 sm:items-end">
          <Button
            type="button"
            variant={hasAccounts ? 'outlined' : 'contained'}
            onClick={onConnect}
            disabled={!loginAvailable}
            startIcon={<DynamicLucideIcon name={hasAccounts ? 'plus' : 'plug-zap'} size={16} />}
            sx={hasAccounts ? outlinedButtonSx : primaryButtonSx}
          >
            {hasAccounts ? 'Tambah Akun' : 'Hubungkan'}
          </Button>
          {!loginAvailable && <p className="text-xs leading-[1.4] text-[#a65e00]">Login sedang tidak tersedia di server</p>}
        </div>
      </div>

      {accounts.map((account) => (
        <AccountRow
          key={account.id}
          account={account}
          isMenuOpen={openMenuId === account.id}
          isChecking={checkingId === account.id}
          onToggleMenu={() => onToggleMenu(account.id)}
          onCheck={() => onCheck(account)}
          onRelogin={() => onRelogin(account)}
          onDisconnect={() => onDisconnect(account)}
        />
      ))}
    </div>
  )
}
