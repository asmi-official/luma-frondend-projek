import { CalendarClock, Pencil, Power, PowerOff, Trash2 } from 'lucide-react'
import { postsAutomatically, type MarketingSchedule } from '../../../pages/pemasaran/types'
import ActionMenu, { type ActionMenuItem } from '../../global/ActionMenu'
import AccountAvatar from './AccountAvatar'
import { formatDateTime, repeatSummary } from './scheduleFormat'

type ScheduleCardProps = {
  schedule: MarketingSchedule
  isMenuOpen: boolean
  onToggleMenu: () => void
  onEdit: () => void
  onToggleActive: () => void
  onDelete: () => void
}

export default function ScheduleCard({ schedule, isMenuOpen, onToggleMenu, onEdit, onToggleActive, onDelete }: ScheduleCardProps) {
  const accounts = schedule.accounts.map((row) => row.account).filter((account) => account !== null)
  const manualCount = accounts.filter((account) => !postsAutomatically(account)).length
  const extras = [
    schedule.maker && `Luma MCP: ${schedule.maker.name}`,
    schedule.is_manual && 'Gambar diunggah manual',
    schedule.categories.length > 1 && 'Kategori bergantian',
    schedule.prepare_weekly && 'Disiapkan tiap Sabtu',
    schedule.with_story && 'Sekalian Story',
    schedule.facebook_single_image && 'Facebook 1 gambar',
  ].filter(Boolean)
  const menuItems: ActionMenuItem[] = [
    { label: 'Edit', icon: <Pencil size={16} />, onClick: onEdit },
    schedule.is_active
      ? {
          label: 'Hentikan',
          icon: <PowerOff size={16} />,
          onClick: onToggleActive,
        }
      : {
          label: 'Aktifkan',
          icon: <Power size={16} />,
          onClick: onToggleActive,
        },
    {
      label: 'Hapus',
      icon: <Trash2 size={16} />,
      onClick: onDelete,
      destructive: true,
    },
  ]

  return (
    <div className={`flex w-full flex-col gap-3 rounded-2xl border border-[#ebedf1] bg-white p-5 ${schedule.is_active ? '' : 'opacity-70'}`}>
      <div className="flex w-full items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#edeffb] text-[#4e5bd6]">
          <CalendarClock size={20} />
        </span>
        <button type="button" onClick={onEdit} className="flex min-w-0 flex-1 flex-col items-start text-left">
          <p className="w-full truncate text-base leading-[1.4] font-semibold text-[#20242d]">{schedule.name}</p>
          <p className="text-xs leading-[1.4] text-[#8f99a7]">
            {schedule.brief?.brand_name ?? 'Brief dihapus'} · {schedule.categories.map((category) => category.value_param).join(', ') || '-'}
          </p>
        </button>
        <span
          className={`shrink-0 rounded-xl border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
            schedule.is_active ? 'border-[#c8e9d4] bg-[#e7f4ec] text-[#149042]' : 'border-[#d9dde2] bg-[#f5f6f7] text-[#8a929b]'
          }`}
        >
          {schedule.is_active ? 'Aktif' : 'Berhenti'}
        </span>
        <ActionMenu isOpen={isMenuOpen} onToggle={onToggleMenu} items={menuItems} ariaLabel={`Menu ${schedule.name}`} />
      </div>

      <div className="flex w-full flex-col gap-1 text-sm text-[#6a7789]">
        <p>{repeatSummary(schedule)} WIB</p>
        <p className="text-xs">
          {schedule.next_publish_at ? `Tayang berikutnya: ${formatDateTime(schedule.next_publish_at)}` : 'Tidak ada tayang berikutnya'}
          {' · '}
          {manualCount === 0 ? 'Langsung tayang' : `${manualCount} akun manual perlu persetujuan`}
        </p>
        {extras.length > 0 && <p className="text-xs">{extras.join(' · ')}</p>}
        {schedule.theme && <p className="line-clamp-2 text-xs">Tema: {schedule.theme}</p>}
      </div>

      <div className="flex w-full flex-wrap gap-1.5">
        {accounts.map((account) => (
          <span key={account.id} className="flex items-center gap-1.5 rounded-lg bg-[#f7f8fc] py-1 pr-2 pl-1 text-xs text-[#20242d]">
            <AccountAvatar account={account} size="size-5" />
            <span className="max-w-[140px] truncate">{account.account_name}</span>
            <span className="text-[#8f99a7]">{account.platform?.value_param}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
