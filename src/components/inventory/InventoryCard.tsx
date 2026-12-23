import type { Inventory } from '../../api/inventory'
import { formatAdjustedQuantity, isSubtraction } from '../../pages/inventory/types'
import { formatLastUpdated } from '../../utils/relativeTime'
import type { ActionMenuItem } from '../global/ActionMenu'
import RecordCard from '../global/RecordCard'
import RowActionMenu from '../global/RowActionMenu'
import InventoryStatusBadge from './InventoryStatusBadge'

type InventoryCardProps = {
  inventory: Inventory
  menuItems: ActionMenuItem[]
  onView: () => void
}

export default function InventoryCard({ inventory, menuItems, onView }: InventoryCardProps) {
  return (
    <RecordCard
      title={inventory.product?.name ?? '-'}
      subtitle={inventory.product?.sku}
      badges={<InventoryStatusBadge status={inventory.status_document} />}
      fields={[
        { label: 'Jenis', value: inventory.type_of_adjustment },
        {
          label: 'Jumlah',
          value: (
            <span className={isSubtraction(inventory) ? 'text-[#d1293d]' : 'text-[#149042]'}>
              {formatAdjustedQuantity(inventory)}
            </span>
          ),
        },
        { label: 'Cabang', value: inventory.company?.company_name ?? '-' },
        { label: 'Terakhir Diperbarui', value: formatLastUpdated(inventory.updated_at) },
        { label: 'Alasan', value: inventory.reason, isWide: true },
      ]}
      menu={
        <RowActionMenu items={menuItems} ariaLabel={`Aksi untuk penyesuaian ${inventory.product?.name ?? ''}`} />
      }
      onView={onView}
    />
  )
}
