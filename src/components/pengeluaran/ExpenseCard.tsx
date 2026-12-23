import type { Purchase } from '../../api/purchase'
import { formatRupiahAmount, getPurchaseTotal } from '../../pages/pengeluaran/types'
import type { ActionMenuItem } from '../global/ActionMenu'
import RecordCard from '../global/RecordCard'
import RowActionMenu from '../global/RowActionMenu'
import ExpenseStatusBadge from './ExpenseStatusBadge'
import { formatShortDate } from './formatShortDate'

type ExpenseCardProps = {
  purchase: Purchase
  menuItems: ActionMenuItem[]
  onView: () => void
}

export default function ExpenseCard({ purchase, menuItems, onView }: ExpenseCardProps) {
  const itemNames = (purchase.items ?? []).map((item) => item.item_name).join(', ')

  return (
    <RecordCard
      title={itemNames || '-'}
      subtitle={purchase.purchase_number}
      badges={<ExpenseStatusBadge status={purchase.status} />}
      fields={[
        { label: 'Total', value: formatRupiahAmount(getPurchaseTotal(purchase)) },
        { label: 'Tanggal', value: formatShortDate(purchase.purchase_date) },
        { label: 'Supplier', value: purchase.supplier_name || '-' },
        { label: 'Cabang', value: purchase.company?.company_name ?? '-' },
      ]}
      menu={<RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${purchase.purchase_number}`} />}
      onView={onView}
    />
  )
}
