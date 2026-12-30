import type { ReactNode } from 'react'
import type { DeliveryRow } from '../../api/deliveryOrder'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { deliveryStatusOf, describeDeliveryItems } from './deliveryProgress'

const HEADERS = ['No. DO', 'Customer', 'Barang', 'Dibawa', 'Dikirim', 'POD (bukti terima)', 'Status']
const DAY_MS = 24 * 60 * 60 * 1000
/** From here a delivery without its signed note is worth a call */
const LATE_DAYS = 3

const daysOnTheWay = ({ status, created_at }: DeliveryRow) => (status === 'shipping' ? Math.floor((Date.now() - new Date(created_at).getTime()) / DAY_MS) : 0)
const carrierOf = ({ courier, sender_name }: DeliveryRow) => [courier ?? 'Tim sendiri', sender_name].filter(Boolean).join(', ')

/** The proof of delivery is the photo of the signed note, with who received it and when */
function describeProof({ status, received_at, recipient_name }: DeliveryRow) {
  if (status === 'received') return `${recipient_name}, ${formatDay(received_at!)}`
  if (status === 'cancelled') return '-'
  return status === 'checking' ? 'Foto masuk, belum dicek' : 'Belum ada'
}

function DeliveryPills({ delivery }: { delivery: DeliveryRow }) {
  const { tone, label } = deliveryStatusOf(delivery)
  const days = daysOnTheWay(delivery)
  return (
    <span className="flex flex-wrap gap-1.5">
      <StatusPill tone={tone}>{delivery.status === 'checking' ? 'Cek POD' : label}</StatusPill>
      {days >= LATE_DAYS && <StatusPill tone="red">Sudah {days} Hari</StatusPill>}
      {delivery.return_order_id && <StatusPill tone="gray">Pengganti Return</StatusPill>}
    </span>
  )
}

type DeliveryListProps = { deliveries: DeliveryRow[]; message: ReactNode; onView: (delivery: DeliveryRow) => void }

/** The deliveries of all orders; a row opens the delivery, where its arrival is confirmed */
export function DeliveryList({ deliveries, message, onView }: DeliveryListProps) {
  return (
    <ResponsiveList
      message={message}
      cards={deliveries.map((delivery) => (
        <RecordCard
          key={delivery.id}
          title={delivery.sales_order.buyer_name}
          subtitle={`${delivery.do_no} · ${delivery.sales_order.so_no}`}
          badges={<DeliveryPills delivery={delivery} />}
          onView={() => onView(delivery)}
          fields={[
            { label: 'Dikirim', value: formatDay(delivery.created_at) },
            { label: 'Dibawa', value: carrierOf(delivery) },
            { label: 'POD (bukti terima)', value: describeProof(delivery), isWide: true },
            { label: 'Barang', value: describeDeliveryItems(delivery, delivery.sales_order.items), isWide: true },
          ]}
        />
      ))}
    >
      <table className="w-full text-left text-[13px] leading-[1.4]">
        <thead className="border-b border-[#ebedf1] bg-[#fafafb] text-xs text-[#797c81]">
          <tr>
            {HEADERS.map((header) => (
              <th key={header} className="px-4 py-3 font-medium whitespace-nowrap">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {deliveries.map((delivery) => (
            <tr key={delivery.id} className="h-[60px] even:bg-[#fafafb]">
              <td className="px-4 whitespace-nowrap">
                <button type="button" onClick={() => onView(delivery)} className="font-semibold text-[#4e5bd6] hover:underline">{delivery.do_no}</button>
                <span className="block text-xs text-[#6a7789]">{delivery.sales_order.so_no}</span>
              </td>
              <td className="px-4 whitespace-nowrap text-[#20242d]">
                {delivery.sales_order.buyer_name}
                <span className="block text-xs text-[#6a7789]">penerima {delivery.recipient_name}</span>
              </td>
              <td className="w-full max-w-0 truncate px-4 text-[#20242d]" title={describeDeliveryItems(delivery, delivery.sales_order.items)}>{describeDeliveryItems(delivery, delivery.sales_order.items)}</td>
              <td className="px-4 whitespace-nowrap text-[#6a7789]">{carrierOf(delivery)}</td>
              <td className="px-4 whitespace-nowrap text-[#6a7789]">{formatDay(delivery.created_at)}</td>
              <td className="px-4 whitespace-nowrap text-[#6a7789]">{describeProof(delivery)}</td>
              <td className="px-4 py-2"><DeliveryPills delivery={delivery} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
