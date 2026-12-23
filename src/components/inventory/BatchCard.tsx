import type { InventoryBatch } from '../../api/inventoryBatch'
import { formatQuantity } from '../../utils/quantity'
import type { ActionMenuItem } from '../global/ActionMenu'
import RecordCard from '../global/RecordCard'
import RowActionMenu from '../global/RowActionMenu'
import BatchProductChips from './BatchProductChips'
import BatchStatusBadge from './BatchStatusBadge'

type BatchCardProps = {
  batch: InventoryBatch
  menuItems: ActionMenuItem[]
}

export default function BatchCard({ batch, menuItems }: BatchCardProps) {
  const unit = batch.unit?.value_param ?? ''

  return (
    <RecordCard
      title={batch.name}
      badges={<BatchStatusBadge batch={batch} />}
      fields={[
        { label: 'Sisa', value: `${formatQuantity(batch.remaining_stock)} ${unit}` },
        { label: 'Jumlah', value: `${formatQuantity(batch.stock)} ${unit}` },
        { label: 'Cabang', value: batch.company?.company_name ?? '-' },
        {
          label: 'Tanggal Masuk',
          value: new Date(batch.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        },
        { label: 'Dipakai Produk', value: <BatchProductChips items={batch.items} />, isWide: true },
      ]}
      menu={<RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${batch.name}`} />}
    />
  )
}
