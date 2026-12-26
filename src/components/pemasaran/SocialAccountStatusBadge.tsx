import { INACTIVE_ACCOUNT_BADGE, SOCIAL_ACCOUNT_STATUSES, type SocialAccount } from '../../pages/pemasaran/types'

function formatShortDate(isoDateTime: string) {
  return new Date(isoDateTime).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function SocialAccountStatusBadge({ account }: { account: SocialAccount }) {
  const status = account.is_active ? SOCIAL_ACCOUNT_STATUSES[account.status] : INACTIVE_ACCOUNT_BADGE
  const title = !account.is_active
    ? 'Akun diabaikan saat posting otomatis'
    : (account.last_error ?? (account.last_checked_at ? `Dicek ${formatShortDate(account.last_checked_at)}` : undefined))

  return (
    <span
      className="rounded-xl border px-3 py-1 text-xs leading-[1.4] font-medium whitespace-nowrap"
      style={{ backgroundColor: status.bg, borderColor: status.border, color: status.text }}
      title={title}
    >
      {status.label}
    </span>
  )
}
