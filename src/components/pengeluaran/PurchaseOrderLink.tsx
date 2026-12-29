import { Link } from 'react-router-dom'
import type { Purchase } from '../../api/purchase'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM } from '../../lib/notificationLink'

/** The purchase order an expense comes from, for those who may open it */
export function PurchaseOrderLink({ order }: { order: NonNullable<Purchase['purchase_order']> }) {
  const { menus } = useAccess()
  if (!canOpenMenu(menus, 'Purchase Order')) return order.po_no
  return (
    <Link to={`${routeByLabel['Purchase Order']}?${DETAIL_PARAM}=${order.id}`} className="font-semibold break-all text-[#4e5bd6] hover:underline">
      {order.po_no}
    </Link>
  )
}
