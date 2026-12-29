import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { OrderReturn, SalesOrder } from '../../api/salesOrder'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM } from '../../lib/notificationLink'
import { formatNumber } from '../../utils/currency'
import { deliveryProgress } from '../delivery-order/deliveryProgress'
import StatusPill, { type StatusPillTone } from '../global/StatusPill'
import { CreateOrderReturn } from '../return/CreateReturn'
import { describeResolution, PROPOSAL_STATUS } from '../return/returnStatus'

const returnPath = (id: string) => `${routeByLabel.Return}?${DETAIL_PARAM}=${id}`

const statusOf = ({ status }: OrderReturn): { label: string; tone: StatusPillTone } => {
  if (status === 'done') return { label: 'Selesai', tone: 'green' }
  return status === 'open' ? { label: 'Resmi', tone: 'purple' } : PROPOSAL_STATUS.customer[status as 'proposed' | 'revising']
}

/** The returns of an order, and the way to give money back for what can not be delivered */
export function OrderReturns({ order }: { order: SalesOrder }) {
  const { menus } = useAccess()
  const navigate = useNavigate()
  const [isCreating, setIsCreating] = useState(false)
  const canOpen = canOpenMenu(menus, 'Return')
  const returns = order.returns.filter(({ status }) => status !== 'cancelled')
  const canReturn = canOpen && order.status === 'paid' && deliveryProgress(order).some(({ rest }) => rest > 0)
  if (returns.length === 0 && !canReturn) return null

  return (
    <>
      {returns.length > 0 && (
        <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
          <h3 className="text-sm font-semibold text-[#20242d]">Return</h3>
          {returns.map((row) => (
            <div key={row.id} className="flex items-start justify-between gap-3 border-t border-[#f0f1f6] pt-3 first-of-type:border-t-0 first-of-type:pt-0">
              <div className="min-w-0 break-words text-[#6a7789]">
                {canOpen ? <Link to={returnPath(row.id)} className="font-semibold text-[#4e5bd6]">{row.return_no}</Link> : <span className="font-semibold text-[#20242d]">{row.return_no}</span>}
                <p>{describeItems(row, order)}</p>
                <p>{describeResolution(row)}</p>
              </div>
              <StatusPill tone={statusOf(row).tone}>{statusOf(row).label}</StatusPill>
            </div>
          ))}
        </section>
      )}
      {canReturn && (
        <button type="button" onClick={() => setIsCreating(true)} className="min-h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
          {order.paid_at ? 'Tidak Bisa Dipenuhi, Kembalikan Uang' : 'Tidak Bisa Dipenuhi, Buat Return'}
        </button>
      )}
      {isCreating && <CreateOrderReturn orderId={order.id} orderNo={order.so_no} onClose={() => setIsCreating(false)} onCreated={({ id }) => navigate(returnPath(id))} />}
    </>
  )
}

const describeItems = ({ items }: OrderReturn, order: SalesOrder) =>
  items
    .flatMap(({ sales_order_item_id, quantity }) => {
      const item = order.items.find(({ id }) => id === sales_order_item_id)
      return item ? [`${item.product_name} ${formatNumber(quantity)} ${item.unit}`] : []
    })
    .join(', ')
