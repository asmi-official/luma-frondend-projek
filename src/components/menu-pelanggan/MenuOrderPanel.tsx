import { useState } from 'react'
import ShoppingCartIcon from '../../icon/ShoppingCartIcon'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'
import { OrderTotals } from '../kasir/OrderTotals'
import type { MenuOrderLine } from './menuOrder'
import MenuSheet from './MenuSheet'
import PortionStepper from './PortionStepper'
import type { MenuOrder } from './useMenuOrder'

/** Bottom bar with the portions and total picked so far, opening the whole order */
export default function MenuOrderPanel({ order }: { order: MenuOrder }) {
  const [isOpen, setIsOpen] = useState(false)
  const isEmpty = order.lines.length === 0

  // Close once the order is emptied, so the sheet does not pop open with the next product
  if (isOpen && isEmpty) setIsOpen(false)
  if (isEmpty) return null

  return (
    <>
      <div className="sticky bottom-0 z-10 border-t border-[#ebedf1] bg-white p-3">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="mx-auto flex h-12 w-full max-w-[912px] items-center gap-3 rounded-xl bg-[#4e5bd6] px-4 text-left text-white hover:bg-[#3f4bc0]"
        >
          <ShoppingCartIcon size={20} />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">
            {order.portions} porsi · {formatRupiahWithPrefix(order.total)}
          </span>
          <span className="shrink-0 text-xs font-medium">Lihat Pesanan</span>
        </button>
      </div>

      <MenuSheet
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Pesanan Saya"
        footer={
          <p className="rounded-xl bg-[#eef0ff] px-4 py-3 text-center text-sm leading-[1.5] font-medium text-[#3a45b0]">
            Tunjukkan layar ini ke kasir untuk memesan dan membayar.
          </p>
        }
      >
        <ul className="flex flex-col divide-y divide-[#f0f1f5]">
          {order.lines.map((line) => (
            <OrderLine key={line.product.id} line={line} onQuantityChange={(quantity) => order.setQuantity(line.product.id, quantity)} />
          ))}
        </ul>
        <div className="flex flex-col gap-4 border-t border-[#f0f1f5] pt-4">
          <OrderTotals subtotal={order.subtotal} discount={order.savings} taxRate={order.taxRate} tax={order.tax} total={order.total} />
          <button type="button" onClick={order.clear} className="h-10 self-center rounded-xl px-4 text-sm font-semibold text-[#d1293d] hover:bg-[#fdf0f1]">
            Kosongkan Pesanan
          </button>
        </div>
      </MenuSheet>
    </>
  )
}

function OrderLine({ line: { product, quantity }, onQuantityChange }: { line: MenuOrderLine; onQuantityChange: (quantity: number) => void }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <ProductThumbnail src={product.photo_url} className="size-14 rounded-xl" iconSize={20} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="line-clamp-2 text-sm leading-[1.35] font-semibold text-[#20242d]">{product.name}</p>
        <p className="text-[13px] text-[#6a7789]">{formatRupiahWithPrefix(product.price * quantity)}</p>
      </div>
      <PortionStepper productName={product.name} quantity={quantity} onChange={onQuantityChange} className="w-28 shrink-0" />
    </li>
  )
}
