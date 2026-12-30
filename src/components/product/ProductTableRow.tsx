import type { Product } from '../../api/product'
import StatusBadge from '../data-master/category/StatusBadge'
import type { ActionMenuItem } from '../global/ActionMenu'
import RowActionMenu from '../global/RowActionMenu'
import ProductThumbnail from '../global/ProductThumbnail'
import { formatBulkPrice, formatMinOrder } from './bulkOrder'
import { costProblem, getProfit, productPrice, profitColor } from './productCost'
import { isLowStock } from './productStock'
import { formatMoney, formatNumber } from '../../utils/currency'

function formatPrice(price: string) {
  return `Rp ${Number(price).toLocaleString('id-ID')}`
}

type ProductTableRowProps = {
  product: Product
  isAlternate: boolean
  /** The branch only sells in bulk: its bulk price and minimal order are shown instead of the retail price */
  isBulk: boolean
  menuItems: ActionMenuItem[]
}

export default function ProductTableRow({ product, isAlternate, isBulk, menuItems }: ProductTableRowProps) {
  return (
    <div className={`flex w-full items-center ${isAlternate ? 'bg-[#fafafb]' : 'bg-white'}`}>
      <div className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-2 pl-4">
        <ProductThumbnail src={product.photo_url} alt={product.name} />
        <div className="flex min-w-0 flex-col items-start whitespace-nowrap">
          <p className="max-w-full truncate text-sm font-medium leading-[1.4] text-[#20242d]" title={product.name}>{product.name}</p>
          <p className="text-xs leading-[1.4] text-[#8f99a7]">{product.sku}</p>
        </div>
      </div>

      <div className="flex w-[130px] shrink-0 items-center px-4 py-3">
        <p className="text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">{product.category}</p>
      </div>

      <CostCell product={product} />

      <div className="flex w-[120px] shrink-0 items-center px-4 py-3">
        <p className="text-sm font-medium leading-[1.4] whitespace-nowrap text-[#20242d]">
          {isBulk ? formatBulkPrice(product) : formatPrice(product.sell_price)}
        </p>
      </div>

      <ProfitCell product={product} isBulk={isBulk} />

      {isBulk && (
        <div className="flex w-[130px] shrink-0 items-center px-4 py-3">
          <p className="text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">{formatMinOrder(product)}</p>
        </div>
      )}

      <div className="flex w-[110px] shrink-0 flex-col justify-center px-4 py-3 leading-[1.4] whitespace-nowrap">
        <p className={`text-sm ${isLowStock(product) ? 'text-[#d1293d]' : 'text-[#6a7789]'}`}>
          {formatNumber(product.stock)} {product.unit}
        </p>
        {product.made_to_order && <p className="text-xs text-[#8f99a7]">bisa dibuat</p>}
      </div>

      <div className="flex w-[110px] shrink-0 items-center px-4 py-3">
        <StatusBadge active={product.active} />
      </div>

      <div className="flex w-[56px] shrink-0 items-center justify-end px-4 py-3">
        <RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${product.name}`} />
      </div>
    </div>
  )
}

const TWO_LINE_CELL = 'flex shrink-0 flex-col justify-center px-4 py-3 text-xs leading-[1.4] whitespace-nowrap text-[#6a7789]'

/** What one product costs, and where that number comes from */
function CostCell({ product }: { product: Product }) {
  const cost = Number(product.cost_price)
  const problem = costProblem(product)
  return (
    <div className={`w-[160px] ${TWO_LINE_CELL}`}>
      <p className="text-sm font-medium text-[#20242d]">{cost > 0 ? formatMoney(cost) : '-'}</p>
      {problem ? <p className="text-[#b97855]">{problem}</p> : <p>{product.auto_cost ? 'Otomatis' : 'Diketik'}</p>}
    </div>
  )
}

function ProfitCell({ product, isBulk }: { product: Product; isBulk: boolean }) {
  const profit = getProfit(Number(product.cost_price), productPrice(product, isBulk))
  const isEstimate = costProblem(product) !== null
  if (!profit) return <div className={`w-[130px] ${TWO_LINE_CELL}`}>-</div>
  return (
    <div className={`w-[130px] ${TWO_LINE_CELL}`}>
      <p className={`text-sm font-semibold ${profitColor(profit, isEstimate)}`}>
        {profit.amount < 0 && 'Rugi '}
        {formatMoney(Math.abs(profit.amount))}
      </p>
      {profit.amount >= 0 && (
        <p>
          {profit.percent}%{isEstimate && ', perkiraan'}
        </p>
      )}
    </div>
  )
}
