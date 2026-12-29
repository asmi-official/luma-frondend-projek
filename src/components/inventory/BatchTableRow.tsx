import { Eye, Pencil, ShoppingBasket, Trash2 } from 'lucide-react'
import type { InventoryBatch } from '../../api/inventoryBatch'
import { formatQuantity } from '../../utils/quantity'
import { HeadOfficeBadge } from '../cabang/HeadOfficeBadge'
import ActionMenu, { type ActionMenuItem } from '../global/ActionMenu'
import BatchStatusBadge from './BatchStatusBadge'

/** The table shows this many products; the detail has them all */
const MAX_PRODUCTS = 2

type BatchTableRowProps = {
  batch: InventoryBatch
  isAlternate: boolean
  isMenuOpen: boolean
  onToggleMenu: () => void
  onOpenDetail: () => void
  onBuyAgain: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function BatchTableRow({
  batch,
  isAlternate,
  isMenuOpen,
  onToggleMenu,
  onOpenDetail,
  onBuyAgain,
  onEdit,
  onDelete,
}: BatchTableRowProps) {
  const hiddenProducts = batch.items.length - MAX_PRODUCTS
  const unit = batch.unit?.value_param ?? ''
  const menuItems: ActionMenuItem[] = [
    { label: 'Lihat Detail', icon: <Eye size={16} />, onClick: onOpenDetail },
    { label: 'Belanja Lagi', icon: <ShoppingBasket size={16} />, onClick: onBuyAgain },
    { label: 'Ubah', icon: <Pencil size={16} />, onClick: onEdit },
    // What came with a purchase order goes back through Return
    ...(batch.po_no ? [] : [{ label: 'Hapus', icon: <Trash2 size={16} />, destructive: true, onClick: onDelete }]),
  ]

  // Name, status and what is left come first: on a phone the rest is reached by scrolling sideways
  return (
    <div
      className={`flex w-full items-center gap-4 px-4 py-3 text-sm leading-[1.4] ${isAlternate ? 'bg-[#fafafb]' : 'bg-white'}`}
    >
      <button
        type="button"
        onClick={onOpenDetail}
        aria-label={`Lihat detail ${batch.name}`}
        className="w-[110px] shrink-0 text-left font-medium break-words text-[#20242d] hover:text-[#4e5bd6] hover:underline"
      >
        {batch.name}
      </button>

      <div className="flex w-[84px] shrink-0 items-center">
        <BatchStatusBadge batch={batch} />
      </div>

      <p className="w-[100px] shrink-0 text-right font-semibold whitespace-nowrap text-[#20242d]">
        {formatQuantity(batch.remaining_stock)} {unit}
      </p>
      <p className="w-[100px] shrink-0 text-right whitespace-nowrap text-[#6a7789]">
        {formatQuantity(batch.stock)} {unit}
      </p>

      <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
        {batch.items.length === 0 && <p className="text-[#8f99a7]">Belum dihubungkan</p>}
        {batch.items.slice(0, MAX_PRODUCTS).map((item) => (
          <span key={item.id} className="rounded-full bg-[#f0f1fe] px-2.5 py-1 text-xs text-[#4d5057]">
            {item.product.name}{' '}
            <span className="font-semibold text-[#3e49ab]">
              {formatQuantity(item.quantity)} {item.unit?.value_param}
            </span>
          </span>
        ))}
        {hiddenProducts > 0 && (
          <button
            type="button"
            onClick={onOpenDetail}
            aria-label={`Lihat ${hiddenProducts} produk lainnya yang memakai ${batch.name}`}
            className="rounded-full border border-[#ced2ff] bg-white px-2.5 py-1 text-xs font-semibold text-[#4e5bd6] hover:bg-[#f0f1fe]"
          >
            +{hiddenProducts} lainnya...
          </button>
        )}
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
