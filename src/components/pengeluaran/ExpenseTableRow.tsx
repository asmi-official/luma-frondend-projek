import { Eye, Paperclip, Pencil } from 'lucide-react'
import type { Purchase } from '../../api/purchase'
import { formatRupiahAmount, getPurchaseTotal } from '../../pages/pengeluaran/types'
import { HeadOfficeBadge } from '../cabang/HeadOfficeBadge'
import ActionMenu, { type ActionMenuItem } from '../global/ActionMenu'
import ExpenseStatusBadge from './ExpenseStatusBadge'

function formatShortDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

type ExpenseTableRowProps = {
  purchase: Purchase
  isAlternate: boolean
  isMenuOpen: boolean
  onToggleMenu: () => void
  onViewDetail: () => void
  onEdit: () => void
}

export default function ExpenseTableRow({
  purchase,
  isAlternate,
  isMenuOpen,
  onToggleMenu,
  onViewDetail,
  onEdit,
}: ExpenseTableRowProps) {
  const [firstItem, ...otherItems] = purchase.items ?? []
  const menuItems: ActionMenuItem[] = [
    { label: 'Lihat Detail', icon: <Eye size={16} />, onClick: onViewDetail },
    // Only a draft can still be changed
    ...(purchase.status === 'Draft' ? [{ label: 'Ubah', icon: <Pencil size={16} />, onClick: onEdit }] : []),
  ]

  return (
    <div className={`flex h-16 w-full items-center gap-4 px-4 ${isAlternate ? 'bg-[#fafafb]' : 'bg-white'}`}>
      <p className="w-[88px] shrink-0 text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">
        {formatShortDate(purchase.purchase_date)}
      </p>

      <button
        type="button"
        onClick={onViewDetail}
        className="flex w-[190px] shrink-0 items-center gap-1.5 text-left text-sm leading-[1.4] font-medium text-[#20242d] hover:text-[#4e5bd6]"
      >
        <span className="truncate" title={purchase.purchase_number}>
          {purchase.purchase_number}
        </span>
        {purchase.attachment_url && (
          <Paperclip size={14} className="shrink-0 text-[#8f99a7]" aria-label="Ada invoice" />
        )}
      </button>

      <p
        className={`w-[136px] shrink-0 truncate text-sm leading-[1.4] ${
          purchase.supplier_name ? 'text-[#6a7789]' : 'text-[#8f99a7]'
        }`}
        title={purchase.supplier_name ?? undefined}
      >
        {purchase.supplier_name || '-'}
      </p>

      <div className="flex min-w-[180px] flex-1 items-center gap-2">
        <p className="min-w-0 truncate text-sm leading-[1.4] text-[#20242d]" title={firstItem?.item_name}>
          {firstItem?.item_name ?? '-'}
        </p>
        {otherItems.length > 0 && (
          <span
            className="shrink-0 rounded-full bg-[#edeffb] px-2 py-0.5 text-xs leading-[1.4] font-medium whitespace-nowrap text-[#4e5bd6]"
            title={otherItems.map((item) => item.item_name).join(', ')}
          >
            +{otherItems.length} lainnya
          </span>
        )}
      </div>

      <div className="flex w-[120px] shrink-0 items-center gap-1.5">
        <p className="truncate text-sm leading-[1.4] text-[#6a7789]">{purchase.company?.company_name ?? '-'}</p>
        {purchase.company && !purchase.company.company_cabang && <HeadOfficeBadge />}
      </div>

      <p className="w-[110px] shrink-0 text-right text-sm leading-[1.4] font-medium whitespace-nowrap text-[#20242d]">
        {formatRupiahAmount(getPurchaseTotal(purchase))}
      </p>

      <p className="w-[120px] shrink-0 truncate text-sm leading-[1.4] text-[#6a7789]" title={purchase.created_by}>
        {purchase.created_by}
      </p>

      <div className="flex w-[72px] shrink-0 items-center">
        <ExpenseStatusBadge status={purchase.status} />
      </div>

      <div className="flex w-10 shrink-0 items-center justify-center">
        <ActionMenu
          isOpen={isMenuOpen}
          onToggle={onToggleMenu}
          items={menuItems}
          ariaLabel={`Aksi untuk ${purchase.purchase_number}`}
        />
      </div>
    </div>
  )
}
