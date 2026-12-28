import { isAxiosError } from 'axios'
import { CircleCheck, CircleX, Clock } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { useBuyerOrder } from '../../api/buyerOrder'
import type { SalesOrder } from '../../api/salesOrder'
import BuyerPage, { BuyerTitleBar } from '../../components/toko/BuyerPage'
import LoadState from '../../components/toko/LoadState'
import OrderItems from '../../components/toko/OrderItems'
import { formatDay, readyDate } from '../../components/toko/orderStatus'
import { BUYER_ORDERS_PATH } from '../../lib/publicPaths'

const STATUS = {
  waiting: { title: 'Menunggu konfirmasi supplier', icon: Clock, color: 'text-[#b5650a]' },
  confirmed: { title: 'Pesanan diterima supplier', icon: CircleCheck, color: 'text-[#17734a]' },
  rejected: { title: 'Pesanan ditolak supplier', icon: CircleX, color: 'text-[#d1293d]' },
}

function describe(order: SalesOrder) {
  if (order.status === 'waiting') return 'Belum ada yang perlu dibayar.'
  if (order.status === 'rejected') return `Alasan: ${order.reject_reason}`
  const ready = readyDate(order)
  return ready ? `Perkiraan siap ${formatDay(ready)}.` : 'Tanyakan jadwal pengerjaannya ke supplier.'
}

/** One Sales Order as the buyer sees it */
export default function BuyerOrder() {
  const { orderId = '' } = useParams()
  const { data: order, isPending, error, refetch } = useBuyerOrder(orderId)

  return (
    <BuyerPage header={<BuyerTitleBar title="Detail Pesanan" backTo={BUYER_ORDERS_PATH} />}>
      <main className="mx-auto flex w-full max-w-[720px] flex-col gap-3 px-4 py-4">
        {order ? (
          <OrderDetail order={order} />
        ) : (
          <LoadState
            isPending={isPending}
            isMissing={isAxiosError(error) && [400, 404].includes(error.response?.status ?? 0)}
            onRetry={() => void refetch()}
            subject="Pesanan"
            missingHint="Pastikan Anda masuk dengan akun yang memesannya."
          />
        )}
      </main>
    </BuyerPage>
  )
}

function OrderDetail({ order }: { order: SalesOrder }) {
  const { title, icon: Icon, color } = STATUS[order.status]
  const card = 'rounded-[18px] bg-white p-4 shadow-[0_6px_18px_#4350c412]'
  const facts = [
    ['Tanggal pesan', formatDay(order.created_at)],
    ['Nomor PO', order.customer_po_no ?? '-'],
    ['Nama usaha', order.buyer_name],
    ['Penerima', `${order.contact_name}, ${order.contact_phone}`],
    ['Alamat', order.address],
    ['Catatan', order.note ?? '-'],
  ]

  return (
    <>
      <section className={`${card} flex items-start gap-3`}>
        <Icon size={26} className={`shrink-0 ${color}`} />
        <div className="min-w-0">
          <h2 className="font-semibold">{title}</h2>
          <p className="text-[13px] leading-[1.5] break-words text-[#5d6979]">{describe(order)}</p>
        </div>
      </section>
      <section className={card}>
        <p className="font-semibold break-all">{order.so_no}</p>
        <p className="border-b border-[#f0f1f6] pb-3 text-xs text-[#5d6979]">{order.company?.company_name}</p>
        <OrderItems items={order.items} total={order.total} />
      </section>
      <dl className={`${card} flex flex-col gap-2.5 text-sm`}>
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="shrink-0 text-[#5d6979]">{label}</dt>
            <dd className="min-w-0 text-right font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
