import { Paperclip } from 'lucide-react'
import type { Purchase } from '../../api/purchase'
import { formatRupiahAmount, getPurchaseTotal } from '../../pages/pengeluaran/types'
import { HeadOfficeBadge } from '../cabang/HeadOfficeBadge'
import type { ActionMenuItem } from '../global/ActionMenu'
import RowActionMenu from '../global/RowActionMenu'
import ExpenseStatusBadge from './ExpenseStatusBadge'
import { formatShortDate } from './formatShortDate'

type ExpenseTableRowProps = {
  purchase: Purchase
  isAlternate: boolean
  menuItems: ActionMenuItem[]
  onViewDetail: () => void
}

export default function ExpenseTableRow({ purchase, isAlternate, menuItems, onViewDetail }: ExpenseTableRowProps) {
  const [firstItem, ...otherItems] = purchase.items ?? []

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

      <div className="min-w-[180px] flex-1">
        <div className="flex items-center gap-2">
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
        {purchase.purchase_order && (
          <p className="truncate text-xs leading-[1.4] text-[#8066b5]" title={purchase.purchase_order.po_no}>
            Pembelian Bahan, {purchase.purchase_order.po_no}
          </p>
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
        <RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${purchase.purchase_number}`} />
      </div>
    </div>
  )
}
