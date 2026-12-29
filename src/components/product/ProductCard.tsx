import type { Product } from '../../api/product'
import type { ActionMenuItem } from '../global/ActionMenu'
import RowActionMenu from '../global/RowActionMenu'
import ProductThumbnail from '../global/ProductThumbnail'
import StatusBadge from '../data-master/category/StatusBadge'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatBulkPrice, formatMinOrder } from './bulkOrder'
import { describeStock, isLowStock } from './productStock'

type ProductCardProps = {
  product: Product
  /** The branch only sells in bulk: its bulk price and minimal order are shown instead of the retail price */
  isBulk: boolean
  menuItems: ActionMenuItem[]
  onView: () => void
}

/** One product as a card, for phones and tablets where the table would scroll sideways */
export default function ProductCard({ product, isBulk, menuItems, onView }: ProductCardProps) {
  return (
    <div className="flex w-full items-start gap-3 rounded-xl border border-[#ebedf1] bg-white p-3">
      <button
        type="button"
        onClick={onView}
        aria-label={`Lihat detail ${product.name}`}
        className="flex min-w-0 flex-1 items-start gap-3 text-left"
      >
        <ProductThumbnail src={product.photo_url} className="size-[72px] rounded-lg" iconSize={24} />
        <span className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
          <span className="line-clamp-2 text-sm font-semibold text-[#20242d]">{product.name}</span>
          <span className="truncate text-xs text-[#8f99a7]">{product.category}</span>
          <span className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-[#20242d]">
            {isBulk ? `Partai ${formatBulkPrice(product)}` : formatRupiahWithPrefix(Number(product.sell_price))}
            <span className={`text-xs font-medium ${isLowStock(product) ? 'text-[#d1293d]' : 'text-[#6a7789]'}`}>{describeStock(product)}</span>
          </span>
          {isBulk && <span className="text-xs text-[#6a7789]">Minimal {formatMinOrder(product)}</span>}
        </span>
      </button>

      <div className="flex shrink-0 flex-col items-end justify-between gap-5">
        <RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${product.name}`} />
        <StatusBadge active={product.active} />
      </div>
    </div>
  )
}
