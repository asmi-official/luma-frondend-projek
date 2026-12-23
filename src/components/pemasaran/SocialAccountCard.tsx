import { PUBLISH_MODES, type SocialAccount } from '../../pages/pemasaran/types'
import type { ActionMenuItem } from '../global/ActionMenu'
import RecordCard from '../global/RecordCard'
import RowActionMenu from '../global/RowActionMenu'
import PlatformMark from './PlatformMark'
import SocialAccountStatusBadge from './SocialAccountStatusBadge'
import { accessValidUntil } from './accessValidUntil'

type SocialAccountCardProps = {
  account: SocialAccount
  /** Empty for everyone but the Owner, who alone can change accounts */
  menuItems: ActionMenuItem[]
}

export default function SocialAccountCard({ account, menuItems }: SocialAccountCardProps) {
  return (
    <RecordCard
      leading={
        account.avatar_url ? (
          <img src={account.avatar_url} alt="" className="size-9 shrink-0 rounded-full object-cover" />
        ) : (
          <PlatformMark platform={account.platform} />
        )
      }
      title={account.account_name}
      subtitle={account.username ? `@${account.username}` : undefined}
      badges={<SocialAccountStatusBadge account={account} />}
      fields={[
        { label: 'Platform', value: account.platform?.value_param ?? '-' },
        { label: 'Cara Tayang', value: PUBLISH_MODES[account.publish_mode] },
        { label: 'Izin Berlaku s/d', value: accessValidUntil(account) },
        { label: 'Dihubungkan oleh', value: account.created_by },
      ]}
      menu={
        menuItems.length > 0 && <RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${account.account_name}`} />
      }
    />
  )
}
