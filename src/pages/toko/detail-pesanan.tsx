import { isAxiosError } from 'axios'
import { CircleCheck, CircleX, Clock, Truck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useBuyerOrder } from '../../api/buyerOrder'
import type { BuyerSalesOrder } from '../../api/salesOrder'
import { shippingStateOf } from '../../components/delivery-order/shippingState'
import BuyerPage, { BuyerTitleBar } from '../../components/toko/BuyerPage'
import CustomerDeliveries from '../../components/toko/CustomerDeliveries'
import CustomerReturns from '../../components/toko/CustomerReturns'
import LoadState from '../../components/toko/LoadState'
import MoneySummary from '../../components/global/MoneySummary'
import { ScheduleCard } from '../../components/payment-terms/ScheduleCard'
import OrderItems from '../../components/toko/OrderItems'
import { formatDay, isBillOpen, isPartlyPaid, isTransferToCheck, isWaitingForApproval, isWaitingForRefund, readyDate } from '../../components/toko/orderStatus'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { BUYER_ORDERS_PATH, salesInvoicePath } from '../../lib/publicPaths'

const STATUS = {
  waiting: { title: 'Menunggu konfirmasi supplier', icon: Clock, color: 'text-[#b5650a]' },
  confirmed: { title: 'Pesanan diterima supplier', icon: CircleCheck, color: 'text-[#17734a]' },
  paid: { title: 'Lunas, sedang dikerjakan', icon: CircleCheck, color: 'text-[#17734a]' },
  sent: { title: 'Pesanan sudah dikirim', icon: Truck, color: 'text-[#17734a]' },
  rejected: { title: 'Pesanan ditolak supplier', icon: CircleX, color: 'text-[#d1293d]' },
  cancelled: { title: 'Pesanan dibatalkan', icon: CircleX, color: 'text-[#d1293d]' },
}

/** Paid, and a part is on its way or received */
const SHIPPING = { title: 'Lunas, sedang dikirim', icon: Truck, color: 'text-[#17734a]' }

/** Paid, but everything goes back as money */
const REFUNDING = { title: 'Menunggu uang kembali', icon: Clock, color: 'text-[#b5650a]' }

/** DP or Tempo: nothing starts before the buyer agrees */
const APPROVING = { title: 'Setujui cara bayarnya', icon: Clock, color: 'text-[#b5650a]' }

function headingOf(order: BuyerSalesOrder) {
  if (isWaitingForRefund(order)) return REFUNDING
  if (isWaitingForApproval(order)) return APPROVING
  if (order.status !== 'paid') return STATUS[order.status]
  const heading = shippingStateOf(order) ? SHIPPING : STATUS.paid
  return order.paid_at ? heading : { ...heading, title: heading.title.replace('Lunas, sedang', 'Sedang') }
}

function describe(order: BuyerSalesOrder) {
  if (isWaitingForRefund(order)) return 'Pesanan ini tidak jadi dikirim. Supplier akan mentransfer uangnya ke rekening Anda.'
  if (order.status === 'waiting') return 'Belum ada yang perlu dibayar.'
  if (order.status === 'rejected' || order.status === 'cancelled') return `Alasan: ${order.reject_reason}`
  if (isWaitingForApproval(order)) return 'Cek jadwal bayarnya, lalu tekan Saya Setuju supaya pesanan mulai diproses.'
  if (isTransferToCheck(order)) return 'Bukti transfer Anda sedang dicek supplier.'
  if (order.status === 'sent') return `Semua barang diterima ${formatDay(order.sent_at!)}.${isBillOpen(order) ? ' Sisa tagihannya belum dibayar.' : ''}`
  if (order.status === 'confirmed' && !order.transfer_reject_reason && isPartlyPaid(order)) return 'Transfernya belum pas. Pesanan dikerjakan setelah kekurangannya diterima.'
  if (order.status === 'confirmed') return order.transfer_reject_reason ? `Bukti transfer belum sesuai: ${order.transfer_reject_reason}` : `Bayar ${order.payment_term === 'deposit' ? 'DP' : 'penuh'} supaya pesanan mulai dikerjakan.`
  if (order.deliveries.length > 0) return 'Lihat pengirimannya di bawah.'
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

function OrderDetail({ order }: { order: BuyerSalesOrder }) {
  const { title, icon: Icon, color } = headingOf(order)
  const card = 'rounded-[18px] bg-white p-4 shadow-[0_6px_18px_#4350c412]'
  const facts = [
    ['Tanggal pesan', formatDay(order.created_at)],
    ['Nomor PO', order.customer_po_no ?? '-'],
    ['Nama usaha', order.buyer_name],
    ['Penerima', `${order.contact_name}, ${order.contact_phone}`],
    ['Alamat', order.address ?? '-'],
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
      {order.payment_term !== 'full' && order.confirmed_at && order.status !== 'cancelled' && <ScheduleCard schedule={order.bill.schedule} />}
      {isPartlyPaid(order) && <MoneySummary rows={[['Tagihan', order.bill.payable], ['Sudah diterima', order.bill.transferred]]} total={['Sisa tagihan', order.bill.remaining]} />}
      {isBillOpen(order) && !isTransferToCheck(order) && (
        <Link to={salesInvoicePath(order.id)} className="flex h-12 items-center justify-center rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0]">
          {isWaitingForApproval(order) ? 'Cek dan Setujui' : `Bayar ${formatRupiahWithPrefix(order.bill.due_now)}`}
        </Link>
      )}
      {order.deliveries.length > 0 && (
        <section className={card}>
          <h2 className="font-semibold">Pengiriman</h2>
          <CustomerDeliveries deliveries={order.deliveries} items={order.items} />
        </section>
      )}
      {order.returns.length > 0 && (
        <section className={card}>
          <h2 className="font-semibold">Tidak jadi dikirim</h2>
          <CustomerReturns returns={order.returns} items={order.items} />
        </section>
      )}
      <section className={card}>
        <p className="font-semibold break-all">{order.so_no}</p>
        <p className="border-b border-[#f0f1f6] pb-3 text-xs text-[#5d6979]">{order.company?.company_name}</p>
        <OrderItems items={order.items} total={order.total} discount_amount={order.discount_amount} />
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
