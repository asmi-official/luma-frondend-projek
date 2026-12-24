import Button from '@mui/material/Button'
import type { AIAccount, AIConnection } from '../../api/aiConnector'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import AIAccountRow from './AIAccountRow'
import AIStatusBadge from './AIStatusBadge'
import { connectionWords, outlinedButtonSx, primaryButtonSx, providerStatus, usesApiKey } from './aiProvider'

const CAPABILITIES = [
  { key: 'text', label: 'Teks', icon: 'message-square-text' },
  { key: 'image', label: 'Gambar', icon: 'image' },
  { key: 'video', label: 'Video', icon: 'clapperboard' },
] as const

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
  const status = providerStatus(provider, accounts)
  const hasAccounts = accounts.length > 0
  const words = connectionWords(provider)
  const canConnect = usesApiKey(provider) || loginAvailable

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
              <AIStatusBadge {...status} />
            </div>
            <p className="text-xs leading-[1.4] text-[#8f99a7]">
              {usesApiKey(provider)
                ? 'Tempel API key milikmu. Biayanya mengikuti pemakaian API dan terpisah dari langganan aplikasinya.'
                : `Login sekali dengan akunmu. Teks, gambar, dan video promosi dibuat memakai kuota akun ${provider.name}-mu.`}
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
            disabled={!canConnect}
            startIcon={<DynamicLucideIcon name={hasAccounts ? words.addIcon : 'plug-zap'} size={16} />}
            sx={hasAccounts ? outlinedButtonSx : primaryButtonSx}
          >
            {hasAccounts ? words.add : 'Hubungkan'}
          </Button>
          {!canConnect && <p className="text-xs leading-[1.4] text-[#a65e00]">Login sedang tidak tersedia di server</p>}
        </div>
      </div>

      {accounts.map((account) => (
        <AIAccountRow
          key={account.id}
          provider={provider}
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
