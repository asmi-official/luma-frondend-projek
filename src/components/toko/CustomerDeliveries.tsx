import { Link } from 'react-router-dom'
import type { CustomerDelivery } from '../../api/deliveryOrder'
import type { SalesOrderItem } from '../../api/salesOrder'
import { deliveryNotePath } from '../../lib/publicPaths'
import { DELIVERY_STATUS, describeDeliveryItems } from '../delivery-order/deliveryProgress'
import StatusPill from '../global/StatusPill'
import { formatDay } from './orderStatus'

type CustomerDeliveriesProps = { deliveries: CustomerDelivery[]; items: Omit<SalesOrderItem, 'product_id'>[] }

/** What was sent and when, for the customer */
export default function CustomerDeliveries({ deliveries, items }: CustomerDeliveriesProps) {
  return (
    <ul className="flex flex-col divide-y divide-[#f0f1f6]">
      {deliveries.map((delivery) => (
        <li key={delivery.id} className="flex flex-col gap-1 py-3 text-[13px] leading-[1.5] text-[#5d6979] last:pb-0">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold break-all text-[#20242d]">{delivery.do_no}</span>
            <StatusPill tone={DELIVERY_STATUS[delivery.status].tone}>{DELIVERY_STATUS[delivery.status].label}</StatusPill>
          </span>
          <span className="break-words">{describeDeliveryItems(delivery, items)}</span>
          {delivery.is_replacement && <span className="font-medium text-[#4e5bd6]">Barang pengganti, tanpa tagihan</span>}
          <span>{delivery.received_at ? `Diterima ${formatDay(delivery.received_at)}` : `Dikirim ${formatDay(delivery.created_at)}`}</span>
          {delivery.by_courier && delivery.status === 'shipping' && (
            <Link to={deliveryNotePath(delivery.id)} className="mt-1 flex h-11 items-center justify-center rounded-xl border border-[#4e5bd6] font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]">
              Barang sudah sampai? Unggah foto
            </Link>
          )}
          {delivery.status === 'received' && (
            <Link to={deliveryNotePath(delivery.id)} className="mt-1 flex h-11 items-center justify-center rounded-xl border border-[#4e5bd6] font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]">
              Lihat surat jalan
            </Link>
          )}
        </li>
      ))}
    </ul>
  )
}
