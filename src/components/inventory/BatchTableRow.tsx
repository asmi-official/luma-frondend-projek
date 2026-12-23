import type { InventoryBatch } from '../../api/inventoryBatch'
import { formatQuantity } from '../../utils/quantity'
import { HeadOfficeBadge } from '../cabang/HeadOfficeBadge'
import type { ActionMenuItem } from '../global/ActionMenu'
import RowActionMenu from '../global/RowActionMenu'
import BatchProductChips from './BatchProductChips'
import BatchStatusBadge from './BatchStatusBadge'

type BatchTableRowProps = {
  batch: InventoryBatch
  isAlternate: boolean
  menuItems: ActionMenuItem[]
}

export default function BatchTableRow({ batch, isAlternate, menuItems }: BatchTableRowProps) {
  const unit = batch.unit?.value_param ?? ''

  return (
    <div
      className={`flex w-full items-center gap-4 px-4 py-3 text-sm leading-[1.4] ${isAlternate ? 'bg-[#fafafb]' : 'bg-white'}`}
    >
      <p className="w-[110px] shrink-0 font-medium break-words text-[#20242d]">{batch.name}</p>

      <div className="flex w-[84px] shrink-0 items-center">
        <BatchStatusBadge batch={batch} />
      </div>

      <p className="w-[100px] shrink-0 text-right font-semibold whitespace-nowrap text-[#20242d]">
        {formatQuantity(batch.remaining_stock)} {unit}
      </p>
      <p className="w-[100px] shrink-0 text-right whitespace-nowrap text-[#6a7789]">
        {formatQuantity(batch.stock)} {unit}
      </p>

      <div className="min-w-0 flex-1">
        <BatchProductChips items={batch.items} />
      </div>

      <div className="flex w-[150px] shrink-0 items-center gap-1.5">
        <p className="truncate text-[#20242d]">{batch.company?.company_name ?? '-'}</p>
        {batch.company && !batch.company.company_cabang && <HeadOfficeBadge />}
      </div>

      <p className="w-[100px] shrink-0 whitespace-nowrap text-[#6a7789]">
        {new Date(batch.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
      </p>

      <div className="flex w-14 shrink-0 items-center justify-center">
        <RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${batch.name}`} />
      </div>
    </div>
  )
}
