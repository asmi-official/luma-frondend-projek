import { Minus, Plus } from 'lucide-react'
import { getUnitPrice, type CartItem } from '../../pages/kasir/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'

type KasirCartItemProps = {
  item: CartItem
  onIncrease: () => void
  onDecrease: () => void
  onRemove: () => void
}

/** One line of the order: photo, name, line total and the quantity stepper */
export function KasirCartItem({ item: { product, quantity }, onIncrease, onDecrease, onRemove }: KasirCartItemProps) {
  const reachedStock = quantity >= product.available_stock
  const isLast = quantity <= 1

  return (
    <div className="flex items-center gap-3 rounded-xl bg-[#f7f8fc] px-3 py-2.5">
      <ProductThumbnail src={product.photo_url} className="size-9 rounded-lg" iconSize={16} />

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-[13px] leading-[16.25px] font-semibold text-[#20242d]" title={product.name}>
          {product.name}
        </p>
        <p className="text-xs leading-[15px] text-[#8f99a7]">{formatRupiahWithPrefix(getUnitPrice(product) * quantity)}</p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          // At quantity 1 the minus button removes the line
          onClick={isLast ? onRemove : onDecrease}
          aria-label={isLast ? `Hapus ${product.name}` : `Kurangi ${product.name}`}
          className="flex size-5 items-center justify-center rounded-full border border-[#e9e9e9] bg-[#fdfeff] text-[#4d5057] hover:bg-[#f0f1f5]"
        >
          <Minus size={12} />
        </button>
        <span className="min-w-[18px] text-center text-[13px] leading-[19.5px] font-semibold text-[#20242d]">{quantity}</span>
        <button
          type="button"
          onClick={onIncrease}
          disabled={reachedStock}
          aria-label={`Tambah ${product.name}`}
          title={reachedStock ? `Stok tersisa ${product.available_stock}` : undefined}
          className="flex size-5 items-center justify-center rounded-full bg-[#4e5bd6] text-[#fdfeff] hover:bg-[#3f4bc0] disabled:bg-[#c7cbe9]"
        >
          <Plus size={12} />
        </button>
      </div>
    </div>
  )
}
