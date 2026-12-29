import { Plus } from 'lucide-react'
import type { Product } from '../../api/product'
import { getNormalPrice, getUnitPrice, type ProductPromo } from '../../pages/kasir/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'
import { describeStock, soldOutReason } from '../product/productStock'
import SoldOutNotice from './SoldOutNotice'

type KasirProductCardProps = {
  product: Product
  promo?: ProductPromo
  /** How many of this product are already in the order */
  quantityInCart: number
  onAdd: () => void
}

export default function KasirProductCard({ product, promo, quantityInCart, onAdd }: KasirProductCardProps) {
  const reason = soldOutReason(product)
  // Stock is the limit: once the order holds all of it, the product cannot be added again
  const canAdd = reason === null && quantityInCart < product.stock

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#f0f1f5] bg-white">
      <div className="relative">
        <button
          type="button"
          onClick={onAdd}
          disabled={!canAdd}
          aria-label={`Tambah ${product.name}`}
          className="block w-full disabled:cursor-not-allowed"
        >
          <ProductThumbnail
            src={product.photo_url}
            alt={product.name}
            className="aspect-[245/179] w-full"
            placeholderClassName="bg-[#f7f8fc]"
            iconSize={reason ? 0 : 28}
          />
          {promo && !reason && (
            <span
              title={promo.name}
              className="absolute top-2 left-2 rounded-full bg-[#d1293d] px-2 py-0.5 text-[11px] leading-[1.4] font-semibold text-white"
            >
              {promo.label}
            </span>
          )}
        </button>
        {reason && <SoldOutNotice product={product} reason={reason} />}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="truncate text-sm leading-[16.25px] font-semibold text-[#20242d]" title={product.name}>
          {product.name}
        </p>
        <p className="truncate text-xs leading-[1.4] text-[#8f99a7]">{describeStock(product)}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
          <div className="flex min-w-0 flex-col gap-0.5">
            {promo && (
              <p className="truncate text-[11px] leading-[14px] text-[#8f99a7] line-through">
                {formatRupiahWithPrefix(getNormalPrice(product))}
              </p>
            )}
            <p className="truncate text-sm leading-[16.25px] font-semibold text-[#4e5bd6]">
              {formatRupiahWithPrefix(getUnitPrice({ product, promo }))}
            </p>
          </div>
          <button
            type="button"
            onClick={onAdd}
            disabled={!canAdd}
            aria-label={`Tambah ${product.name}`}
            title={canAdd ? 'Tambah ke pesanan' : (reason ?? `Tinggal ${product.stock}, sudah semua di pesanan`)}
            className="relative flex size-[26px] shrink-0 items-center justify-center rounded-full bg-[#4e5bd6] text-[#fdfeff] hover:bg-[#3f4bc0] disabled:bg-[#c7cbe9]"
          >
            <Plus size={18} />
            {quantityInCart > 0 && (
              <span className="absolute -top-2 -right-2 flex min-w-4 items-center justify-center rounded-full border-2 border-white bg-[#20242d] px-1 text-[10px] leading-none font-semibold text-white">
                {quantityInCart}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
