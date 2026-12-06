import { Pencil, Power, PowerOff, RefreshCw, ShieldCheck, Unlink } from 'lucide-react'
import {
  INACTIVE_ACCOUNT_BADGE,
  SOCIAL_ACCOUNT_STATUSES,
  PUBLISH_MODES,
  type SocialAccount,
} from '../../pages/pemasaran/types'
import ActionMenu, { type ActionMenuItem } from '../global/ActionMenu'
import PlatformMark from './PlatformMark'

function formatShortDate(isoDateTime: string) {
  return new Date(isoDateTime).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Until when Luma may post: a date only when the access really runs out and nobody renews it */
function accessValidUntil(account: SocialAccount) {
  if (account.publish_mode !== 'api') return '-'
  // e.g. TikTok: the access lasts a day but Luma renews it every day by itself
  if (account.auto_renew) return 'Diperpanjang otomatis'
  // e.g. a Facebook Page: the access never runs out unless it is revoked
  if (!account.token_expires_at) return 'Tanpa batas'
  return formatShortDate(account.token_expires_at)
}

type SocialAccountTableRowProps = {
  account: SocialAccount
  isAlternate: boolean
  isMenuOpen: boolean
  /** Only the Owner can change accounts; everyone else sees the row without actions */
  canManage: boolean
  onToggleMenu: () => void
  onEdit: () => void
  /** Set when the platform has its own sign-in page: "Hubungkan Ulang" opens it instead of the token form */
  onReconnect?: () => void
  onCheck: () => void
  onToggleActive: () => void
  onDisconnect: () => void
}

export default function SocialAccountTableRow({
  account,
  isAlternate,
  isMenuOpen,
  canManage,
  onToggleMenu,
  onEdit,
  onReconnect,
  onCheck,
  onToggleActive,
  onDisconnect,
}: SocialAccountTableRowProps) {
  const status = account.is_active ? SOCIAL_ACCOUNT_STATUSES[account.status] : INACTIVE_ACCOUNT_BADGE
  const isApi = account.publish_mode === 'api'
  const needsReconnect = isApi && account.status !== 'connected'
  const menuItems: ActionMenuItem[] = [
    needsReconnect
      ? { label: 'Hubungkan Ulang', icon: <RefreshCw size={16} />, onClick: onReconnect ?? onEdit }
      : { label: 'Edit', icon: <Pencil size={16} />, onClick: onEdit },
    ...(isApi ? [{ label: 'Cek Koneksi', icon: <ShieldCheck size={16} />, onClick: onCheck }] : []),
    account.is_active
      ? { label: 'Nonaktifkan', icon: <PowerOff size={16} />, onClick: onToggleActive }
      : { label: 'Aktifkan', icon: <Power size={16} />, onClick: onToggleActive },
    { label: 'Putuskan', icon: <Unlink size={16} />, onClick: onDisconnect, destructive: true },
  ]
  const statusTitle = !account.is_active
    ? 'Akun diabaikan saat posting otomatis'
    : (account.last_error ?? (account.last_checked_at ? `Dicek ${formatShortDate(account.last_checked_at)}` : undefined))

  return (
    <div className={`flex h-16 w-full items-center gap-4 px-4 ${isAlternate ? 'bg-[#fafafb]' : 'bg-white'}`}>
      <div className={`flex min-w-[220px] flex-1 items-center gap-3 ${account.is_active ? '' : 'opacity-60'}`}>
        {account.avatar_url ? (
          <img src={account.avatar_url} alt="" className="size-8 shrink-0 rounded-full object-cover" />
        ) : (
          <PlatformMark platform={account.platform} />
        )}
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-sm leading-[1.4] font-medium text-[#20242d]" title={account.account_name}>
            {account.account_name}
          </p>
          {account.username && <p className="truncate text-xs leading-[1.4] text-[#8f99a7]">@{account.username}</p>}
        </div>
      </div>

      <div className="flex w-[120px] shrink-0 items-center gap-2">
        <PlatformMark platform={account.platform} size={20} />
        <p className="truncate text-sm leading-[1.4] text-[#6a7789]">{account.platform?.value_param ?? '-'}</p>
      </div>

      <p className="w-[120px] shrink-0 text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">
        {PUBLISH_MODES[account.publish_mode]}
      </p>

      <p className="w-[160px] shrink-0 text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">
        {accessValidUntil(account)}
      </p>

      <p className="w-[140px] shrink-0 truncate text-sm leading-[1.4] text-[#6a7789]" title={account.created_by}>
        {account.created_by}
      </p>

      <div className="flex w-[130px] shrink-0 items-center">
        <span
          className="rounded-xl border px-3 py-1 text-xs leading-[1.4] font-medium whitespace-nowrap"
          style={{ backgroundColor: status.bg, borderColor: status.border, color: status.text }}
          title={statusTitle}
        >
          {status.label}
        </span>
      </div>

      <div className="flex w-10 shrink-0 items-center justify-center">
        {canManage && (
          <ActionMenu
            isOpen={isMenuOpen}
            onToggle={onToggleMenu}
            items={menuItems}
            ariaLabel={`Aksi untuk ${account.account_name}`}
          />
        )}
      </div>
    </div>
  )
}
