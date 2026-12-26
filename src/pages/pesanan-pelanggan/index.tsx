import { CircleCheck, CircleX, Clock, MessageCircle, SearchX, WifiOff } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { isOrderMissing, useCustomerOrder, type CustomerOrder as Order } from '../../api/customerOrder'
import logo from '../../assets/logo.svg'
import CopyButton from '../../components/global/CopyButton'
import EmptyState from '../../components/global/EmptyState'
import OrderInvoice from '../../components/pesanan-pelanggan/OrderInvoice'
import OrderPayment from '../../components/pesanan-pelanggan/OrderPayment'
import { invoiceMessage, orderNumber } from '../../lib/invoiceMessage'
import { whatsappUrl } from '../../lib/whatsapp'
import type { TransactionStatus } from '../riwayat-transaksi/types'

const STATUS: Record<TransactionStatus, { title: string; description: string; label: string; icon: typeof Clock; color: string }> = {
  pending: { title: 'Menunggu pembayaran', description: 'Pesanan diproses setelah pembayaran diterima.', label: 'Menunggu pembayaran', icon: Clock, color: 'text-[#b5650a]' },
  paid: { title: 'Pembayaran berhasil', description: 'Sebutkan nomor pesanan ini saat mengambil pesanan.', label: 'Lunas', icon: CircleCheck, color: 'text-[#149042]' },
  cancelled: { title: 'Pesanan tidak dibayar', description: 'Waktu bayarnya sudah habis. Silakan pesan lagi dari menu.', label: 'Dibatalkan', icon: CircleX, color: 'text-[#d1293d]' },
  refunded: { title: 'Pesanan dibatalkan', description: 'Tanyakan pengembalian uangnya ke kasir.', label: 'Dibatalkan', icon: CircleX, color: 'text-[#d1293d]' },
}

/** One customer order: how to pay it, then the invoice that proves it. Opened from the menu or a shared link */
export default function CustomerOrder() {
  const { orderId = '' } = useParams()
  const { data: order, isPending, error, refetch } = useCustomerOrder(orderId)

  if (order) return <OrderDetail order={order} />

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f7f8fc]">
      {isPending ? (
        <p className="text-sm text-[#6a7789]">Memuat pesanan...</p>
      ) : isOrderMissing(error) ? (
        <EmptyState icon={<SearchX size={22} />} title="Pesanan tidak ditemukan" description="Periksa lagi link-nya, atau tanyakan ke kasir." />
      ) : (
        <EmptyState
          icon={<WifiOff size={22} />}
          title="Pesanan gagal dimuat"
          description="Periksa koneksi internet, lalu coba lagi."
          action={
            <button type="button" onClick={() => void refetch()} className="h-10 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white">
              Coba Lagi
            </button>
          }
        />
      )}
    </main>
  )
}

function OrderDetail({ order }: { order: Order }) {
  const { branch, customer, invoice_no, status } = order
  const { title, description, label, icon: Icon, color } = STATUS[status]
  const chat = whatsappUrl(
    branch.phone,
    invoiceMessage(`Halo ${branch.name}, saya ${customer.name}. Ini pesanan saya.`, {
      id: order.id, invoiceNo: invoice_no, statusLabel: label, lines: order.items, total: order.total,
    }),
  )

  return (
    <main className="min-h-dvh bg-[#f7f8fc] px-4 py-6">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-4">
        <header className="flex flex-col items-center gap-1 rounded-2xl bg-white px-4 py-6 text-center">
          <p className="text-sm font-medium text-[#6a7789]">{branch.name}</p>
          <Icon size={36} className={`my-1 ${color}`} />
          <h1 className="text-xl font-bold text-[#20242d]">{title}</h1>
          <p className="text-[13px] leading-[1.5] text-[#6a7789]">{description}</p>
          <p className="pt-3 text-xs text-[#6a7789]">No. Pesanan</p>
          <p className="text-3xl font-bold tracking-wider text-[#4e5bd6]">{orderNumber(invoice_no)}</p>
          {order.is_test && <p className="pt-1 text-xs font-medium text-[#b5650a]">Pembayaran tes, bukan uang asli</p>}
        </header>

        {status === 'pending' && <OrderPayment order={order} />}
        <OrderInvoice order={order} />

        <div className="flex flex-col gap-3">
          {chat && status !== 'cancelled' && (
            <a
              href={chat}
              target="_blank"
              rel="noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#149042] px-4 text-sm font-semibold text-white hover:bg-[#107536]"
            >
              <MessageCircle size={18} />
              Kirim Invoice ke WhatsApp
            </a>
          )}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#f0f1f5] bg-white px-4 py-3">
            <p className="text-[13px] leading-[1.5] text-[#6a7789]">Simpan link halaman ini sebagai bukti pesanan.</p>
            <CopyButton value={window.location.href} label="Link pesanan" />
          </div>
          <Link to={`/menu/${branch.id}`} className="flex h-10 items-center justify-center text-sm font-semibold text-[#4e5bd6]">
            Kembali ke Menu
          </Link>
        </div>
        <img src={logo} alt="Luma" className="mx-auto h-5" />
      </div>
    </main>
  )
}
