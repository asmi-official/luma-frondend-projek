import type { Product } from '../../api/product'
import StatusBadge from '../data-master/category/StatusBadge'
import type { ActionMenuItem } from '../global/ActionMenu'
import RowActionMenu from '../global/RowActionMenu'
import ProductThumbnail from '../global/ProductThumbnail'
import { formatBulkPrice, formatMinOrder } from './bulkOrder'

function formatPrice(price: string) {
  return `Rp ${Number(price).toLocaleString('id-ID')}`
}

type ProductTableRowProps = {
  product: Product
  isAlternate: boolean
  /** The branch only sells in bulk: its bulk price and minimal order take the place of price and stock */
  isBulk: boolean
  menuItems: ActionMenuItem[]
}

export default function ProductTableRow({ product, isAlternate, isBulk, menuItems }: ProductTableRowProps) {
  const isLowStock = !isBulk && product.stock <= 10

  return (
    <div className={`flex w-full items-center ${isAlternate ? 'bg-[#fafafb]' : 'bg-white'}`}>
      <div className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-2 pl-4">
        <ProductThumbnail src={product.photo_url} alt={product.name} />
        <div className="flex min-w-0 flex-col items-start whitespace-nowrap">
          <p className="text-sm font-medium leading-[1.4] text-[#20242d]">{product.name}</p>
          <p className="text-xs leading-[1.4] text-[#8f99a7]">{product.sku}</p>
        </div>
      </div>

      <div className="flex w-[130px] shrink-0 items-center px-4 py-3">
        <p className="text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">{product.category}</p>
      </div>

      <div className="flex w-[120px] shrink-0 items-center px-4 py-3">
        <p className="text-sm font-medium leading-[1.4] whitespace-nowrap text-[#20242d]">
          {isBulk ? formatBulkPrice(product) : formatPrice(product.sell_price)}
        </p>
      </div>

      <div className={`flex shrink-0 items-center px-4 py-3 ${isBulk ? 'w-[130px]' : 'w-[90px]'}`}>
        <p
          className={`text-sm leading-[1.4] whitespace-nowrap ${isLowStock ? 'text-[#d1293d]' : 'text-[#6a7789]'}`}
        >
          {isBulk ? formatMinOrder(product) : product.stock}
        </p>
      </div>

      <div className="flex w-[120px] shrink-0 items-center px-4 py-3">
        <StatusBadge active={product.active} />
      </div>

      <div className="flex w-[56px] shrink-0 items-center justify-end px-4 py-3">
        <RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${product.name}`} />
      </div>
    </div>
  )
}
