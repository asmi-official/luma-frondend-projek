import Button from '@mui/material/Button'
import type { AIAccount, AIProvider } from '../../api/aiConnector'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { formatLastUpdated } from '../../utils/relativeTime'
import ActionMenu from '../global/ActionMenu'
import AIStatusBadge from './AIStatusBadge'
import { accountStatus, connectionWords, needsLogin, outlinedButtonSx } from './aiProvider'

function usageText(provider: AIProvider, account: AIAccount) {
  const { text, image, video } = provider.driver_info
  const parts = [text && `${account.chats} teks`, image && `${account.images} gambar`, video && `${account.videos} video`].filter(Boolean)
  const lastUsed = account.last_used_at ? `terakhir dipakai ${formatLastUpdated(account.last_used_at).toLowerCase()}` : 'belum pernah dipakai'
  return `${parts.join(' · ')} · ${lastUsed}`
}

type AIAccountRowProps = {
  provider: AIProvider
  account: AIAccount
  isMenuOpen: boolean
  isChecking: boolean
  onToggleMenu: () => void
  onCheck: () => void
  onRelogin: () => void
  onDisconnect: () => void
}

export default function AIAccountRow({ provider, account, isMenuOpen, isChecking, onToggleMenu, onCheck, onRelogin, onDisconnect }: AIAccountRowProps) {
  const words = connectionWords(provider)
  const status = account.enabled ? accountStatus(provider, account.status) : { tone: 'neutral' as const, label: 'Nonaktif' }

  return (
    <div className="flex w-full items-center gap-3 border-t border-[#ebedf1] px-4 py-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#d9ddfc]">
        <span className="text-[13px] font-bold text-[#4e5bd6]">{account.name.charAt(0).toUpperCase()}</span>
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <p className="truncate text-sm leading-[1.4] font-medium text-[#20242d]">{account.name}</p>
          {isChecking ? <AIStatusBadge tone="neutral" label="Mengecek..." /> : <AIStatusBadge {...status} />}
        </div>
        <p className="text-xs leading-[1.4] text-[#8f99a7]">{usageText(provider, account)}</p>
        {needsLogin(account) && account.last_error && (
          <p className="text-xs leading-[1.4] text-[#c83e50]">{account.last_error}</p>
        )}
      </div>

      {needsLogin(account) && (
        <Button type="button" variant="outlined" onClick={onRelogin} sx={{ ...outlinedButtonSx, display: { xs: 'none', sm: 'inline-flex' } }}>
          {words.renew}
        </Button>
      )}

      <ActionMenu
        isOpen={isMenuOpen}
        onToggle={onToggleMenu}
        ariaLabel={`Aksi akun ${account.name}`}
        items={[
          { label: words.check, icon: <DynamicLucideIcon name="refresh-cw" size={16} />, onClick: onCheck },
          { label: words.renew, icon: <DynamicLucideIcon name={words.renewIcon} size={16} />, onClick: onRelogin },
          { label: 'Putuskan', icon: <DynamicLucideIcon name="unlink" size={16} />, onClick: onDisconnect, destructive: true },
        ]}
      />
    </div>
  )
}
