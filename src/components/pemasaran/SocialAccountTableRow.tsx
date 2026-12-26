import { PUBLISH_MODES, type SocialAccount } from '../../pages/pemasaran/types'
import type { ActionMenuItem } from '../global/ActionMenu'
import RowActionMenu from '../global/RowActionMenu'
import PlatformMark from './PlatformMark'
import SocialAccountStatusBadge from './SocialAccountStatusBadge'
import { accessValidUntil } from './accessValidUntil'

type SocialAccountTableRowProps = {
  account: SocialAccount
  isAlternate: boolean
  /** Empty for everyone but the Owner, who alone can change accounts */
  menuItems: ActionMenuItem[]
}

export default function SocialAccountTableRow({ account, isAlternate, menuItems }: SocialAccountTableRowProps) {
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
        <SocialAccountStatusBadge account={account} />
      </div>

      <div className="flex w-10 shrink-0 items-center justify-center">
        {menuItems.length > 0 && (
          <RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${account.account_name}`} />
        )}
      </div>
    </div>
  )
}
