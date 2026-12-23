import { Pencil, ShoppingBasket, Trash2 } from 'lucide-react'
import type { InventoryBatch } from '../../api/inventoryBatch'
import { formatQuantity } from '../../utils/quantity'
import { HeadOfficeBadge } from '../cabang/HeadOfficeBadge'
import ActionMenu, { type ActionMenuItem } from '../global/ActionMenu'

const STATUS_STYLES = {
  Baru: 'border-[#ced2ff] bg-[#f0f1fe] text-[#4e5bd6]',
  Dipakai: 'border-[#c8e9d4] bg-[#e7f4ec] text-[#149042]',
  Habis: 'border-[#f2c7ce] bg-[#fdedef] text-[#c83e50]',
}

/** Follows what is left, so it can never disagree with the stock: untouched, partly used, or used up */
function getBatchStatus({ stock, remaining_stock }: InventoryBatch): keyof typeof STATUS_STYLES {
  if (remaining_stock <= 0) return 'Habis'
  return remaining_stock < stock ? 'Dipakai' : 'Baru'
}

type BatchTableRowProps = {
  batch: InventoryBatch
  isAlternate: boolean
  isMenuOpen: boolean
  onToggleMenu: () => void
  onBuyAgain: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function BatchTableRow({
  batch,
  isAlternate,
  isMenuOpen,
  onToggleMenu,
  onBuyAgain,
  onEdit,
  onDelete,
}: BatchTableRowProps) {
  const status = getBatchStatus(batch)
  const unit = batch.unit?.value_param ?? ''
  const menuItems: ActionMenuItem[] = [
    { label: 'Belanja Lagi', icon: <ShoppingBasket size={16} />, onClick: onBuyAgain },
    { label: 'Ubah', icon: <Pencil size={16} />, onClick: onEdit },
    { label: 'Hapus', icon: <Trash2 size={16} />, destructive: true, onClick: onDelete },
  ]

  // Name, status and what is left come first: on a phone the rest is reached by scrolling sideways
  return (
    <div
      className={`flex w-full items-center gap-4 px-4 py-3 text-sm leading-[1.4] ${isAlternate ? 'bg-[#fafafb]' : 'bg-white'}`}
    >
      <p className="w-[110px] shrink-0 font-medium break-words text-[#20242d]">{batch.name}</p>

      <div className="flex w-[84px] shrink-0 items-center">
        <span className={`rounded-xl border px-3 py-1 text-xs font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}>
          {status}
        </span>
      </div>

      <p className="w-[100px] shrink-0 text-right font-semibold whitespace-nowrap text-[#20242d]">
        {formatQuantity(batch.remaining_stock)} {unit}
      </p>
      <p className="w-[100px] shrink-0 text-right whitespace-nowrap text-[#6a7789]">
        {formatQuantity(batch.stock)} {unit}
      </p>

      <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
        {batch.items.length === 0 && <p className="text-[#8f99a7]">Belum dihubungkan</p>}
        {batch.items.map((item) => (
          <span key={item.id} className="rounded-full bg-[#f0f1fe] px-2.5 py-1 text-xs text-[#4d5057]">
            {item.product.name}{' '}
            <span className="font-semibold text-[#3e49ab]">
              {formatQuantity(item.quantity)} {item.unit?.value_param}
            </span>
          </span>
        ))}
      </div>

      <div className="flex w-[150px] shrink-0 items-center gap-1.5">
        <p className="truncate text-[#20242d]">{batch.company?.company_name ?? '-'}</p>
        {batch.company && !batch.company.company_cabang && <HeadOfficeBadge />}
      </div>

      <p className="w-[100px] shrink-0 whitespace-nowrap text-[#6a7789]">
        {new Date(batch.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
      </p>

      <div className="flex w-14 shrink-0 items-center justify-center">
        <ActionMenu isOpen={isMenuOpen} onToggle={onToggleMenu} items={menuItems} ariaLabel={`Aksi untuk ${batch.name}`} />
      </div>
    </div>
  )
}
