import type { ReactNode } from 'react'
import type { PurchaseOrder } from '../../api/purchaseOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { describePriced, formatPacked, pricedTotal } from '../../utils/pack'
import StatusPill from '../global/StatusPill'
import { goodsName, restOf } from './purchaseOrderStatus'

/** What was ordered and what it costs; once goods came in, also how much of it is there */
export function OrderGoods({ order }: { order: PurchaseOrder }) {
  const hasArrivals = order.items.some(({ received }) => received > 0)
  const discount = Number(order.discount_amount)
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      {order.items.map((item) => {
        const { id, received, is_bonus } = item
        const rest = restOf(item)
        return (
          <div key={id} className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-semibold break-words text-[#20242d]">{goodsName(item)}</p>
              {!is_bonus && <Small>{describePriced(item)}</Small>}
              {order.status !== 'cancelled' && (
                <Small>
                  Diterima {received > 0 ? formatPacked({ ...item, quantity: received }) : 0} dari {formatPacked(item)}
                </Small>
              )}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              {is_bonus ? <p className="font-semibold text-[#149042]">Gratis</p> : <p className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(pricedTotal(item))}</p>}
              {hasArrivals && <StatusPill tone={rest > 0 ? 'amber' : 'green'}>{rest > 0 ? `Kurang ${formatPacked({ ...item, quantity: rest })}` : 'Lengkap'}</StatusPill>}
            </div>
          </div>
        )
      })}
      {discount > 0 && <TotalRow label="Potongan dari supplier" value={-discount} />}
      <TotalRow label="Total" value={order.total} />
      {order.closed_at && order.payable !== order.total && <TotalRow label="Dibayar, sesuai yang datang" value={order.payable} />}
    </section>
  )
}

const Small = ({ children }: { children: ReactNode }) => <p className="text-xs text-[#6a7789]">{children}</p>

const TotalRow = ({ label, value }: { label: string; value: number }) => (
  <p className="flex justify-between gap-4 border-t border-[#ebedf1] pt-3 text-[#6a7789]">
    {label}
    <span className="font-semibold text-[#20242d]">{value < 0 && '-'}{formatRupiahWithPrefix(Math.abs(value))}</span>
  </p>
)
