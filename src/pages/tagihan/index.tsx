import { Ban, CircleCheck, CircleX, Clock, FileSearch, Truck } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { downloadBill, isInvoiceMissing, useSalesInvoice, type SalesInvoice as Invoice } from '../../api/salesInvoice'
import logo from '../../assets/logo.svg'
import DownloadPdfButton from '../../components/document/DownloadPdfButton'
import OrderPayment from '../../components/pesanan-pelanggan/OrderPayment'
import InvoicePayment from '../../components/tagihan/InvoicePayment'
import CustomerDeliveries from '../../components/toko/CustomerDeliveries'
import CustomerReturns from '../../components/toko/CustomerReturns'
import LoadState from '../../components/toko/LoadState'
import OrderItems from '../../components/toko/OrderItems'
import { formatDay, isWaitingForRefund, readyDate } from '../../components/toko/orderStatus'
import MoneySummary from '../../components/global/MoneySummary'
import { formatRupiahWithPrefix } from '../../utils/currency'

const AMBER = 'text-[#b5650a]'
const GREEN = 'text-[#149042]'
const RED = 'text-[#d1293d]'

const WITH_INVOICE: Invoice['status'][] = ['confirmed', 'paid', 'sent']

function describe(invoice: Invoice) {
  const { status, reason, transfer, branch, paid_at, items, sent_at, deliveries, transferred, remaining } = invoice
  switch (status) {
    case 'waiting':
      return { title: 'Menunggu konfirmasi', description: `${branch.name} sedang memeriksa pesanan ini. Belum perlu dibayar.`, icon: Clock, color: AMBER }
    case 'confirmed':
      if (transfer?.reject_reason) return { title: 'Bukti transfer belum sesuai', description: transfer.reject_reason, icon: CircleX, color: RED }
      if (transfer) return { title: 'Bukti sedang dicek', description: `Terkirim ${formatDay(transfer.sent_at)}. ${branch.name} akan mencocokkannya dengan uang yang masuk.`, icon: FileSearch, color: AMBER }
      if (transferred > 0) return { title: `Kurang ${formatRupiahWithPrefix(remaining)}`, description: 'Pesanan dikerjakan setelah sisanya diterima.', icon: Clock, color: AMBER }
      return { title: 'Belum dibayar', description: 'Pesanan dikerjakan setelah dibayar penuh.', icon: Clock, color: AMBER }
    case 'paid': {
      if (isWaitingForRefund(invoice)) return { title: 'Menunggu uang kembali', description: `Pesanan ini tidak jadi dikirim. ${branch.name} akan mentransfer uangnya ke rekening Anda.`, icon: Clock, color: AMBER }
      if (deliveries.length > 0) return { title: 'Lunas, sedang dikirim', description: 'Lihat pengirimannya di bawah.', icon: Truck, color: GREEN }
      const ready = readyDate({ paid_at, items })
      return { title: 'Lunas', description: ready ? `Sedang dikerjakan, perkiraan siap ${formatDay(ready)}.` : 'Pesanan Anda sedang dikerjakan.', icon: CircleCheck, color: GREEN }
    }
    case 'sent':
      return { title: 'Sudah dikirim', description: `Selesai ${formatDay(sent_at!)}.`, icon: Truck, color: GREEN }
    case 'rejected':
      return { title: 'Pesanan ditolak', description: reason ?? '', icon: CircleX, color: RED }
    case 'cancelled':
      return { title: 'Pesanan dibatalkan', description: reason ?? '', icon: Ban, color: RED }
  }
}

/** The bill of a Sales Order: how to pay it, then the proof that it is paid. Opened from the link in the invoice */
export default function SalesInvoice() {
  const { orderId = '' } = useParams()
  const { data: invoice, isPending, error, refetch } = useSalesInvoice(orderId)

  return (
    <main className="min-h-dvh bg-[#f7f8fc] px-4 py-6">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-4">
        {invoice ? (
          <InvoiceDetail invoice={invoice} />
        ) : (
          <LoadState isPending={isPending} isMissing={isInvoiceMissing(error)} onRetry={() => void refetch()} subject="Tagihan" missingHint="Periksa lagi link-nya, atau tanyakan ke penjualnya." />
        )}
      </div>
    </main>
  )
}

function InvoiceDetail({ invoice }: { invoice: Invoice }) {
  const { title, description, icon: Icon, color } = describe(invoice)
  const facts = [
    ['No. Sales Order', invoice.so_no],
    ['Tanggal pesan', formatDay(invoice.created_at)],
    ['Tanggal bayar', invoice.paid_at && formatDay(invoice.paid_at)],
    ['Pemesan', `${invoice.customer.name} (${invoice.customer.phone})`],
    ['Nomor PO', invoice.customer_po_no],
    ['Alamat penjual', invoice.branch.address],
  ]

  return (
    <>
      <header className="flex flex-col items-center gap-1 rounded-2xl bg-white px-4 py-6 text-center">
        <p className="text-sm font-medium text-[#6a7789]">{invoice.branch.name}</p>
        <Icon size={36} className={`my-1 ${color}`} />
        <h1 className="text-xl font-bold text-[#20242d]">{title}</h1>
        <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{description}</p>
        {invoice.payment?.is_test && <p className="pt-1 text-xs font-medium text-[#b5650a]">Pembayaran tes, bukan uang asli</p>}
      </header>

      {invoice.status === 'confirmed' && invoice.transferred > 0 && (
        <MoneySummary rows={[['Tagihan', Number(invoice.total)], ['Sudah diterima', invoice.transferred]]} total={['Sisa yang harus ditransfer', invoice.remaining]} />
      )}
      {invoice.refund && <RefundNote refund={invoice.refund} />}
      {invoice.status === 'confirmed' && <PaySection invoice={invoice} />}

      {invoice.deliveries.length > 0 && (
        <section className="rounded-2xl border border-[#f0f1f5] bg-white p-4 sm:p-6">
          <h2 className="text-base font-semibold text-[#20242d]">Pengiriman</h2>
          <CustomerDeliveries deliveries={invoice.deliveries} items={invoice.items} />
        </section>
      )}

      {invoice.returns.length > 0 && (
        <section className="rounded-2xl border border-[#f0f1f5] bg-white p-4 sm:p-6">
          <h2 className="text-base font-semibold text-[#20242d]">Tidak jadi dikirim</h2>
          <CustomerReturns returns={invoice.returns} items={invoice.items} />
        </section>
      )}

      <section className="flex flex-col gap-2 rounded-2xl border border-[#f0f1f5] bg-white p-4 sm:p-6">
        <h2 className="text-base font-semibold text-[#20242d]">Rincian pesanan</h2>
        <OrderItems items={invoice.items} total={invoice.total} />
        <dl className="flex flex-col gap-2 border-t border-dashed border-[#e4e6ed] pt-4 text-[13px] leading-[1.5]">
          {facts.map(
            ([label, value]) =>
              value && (
                <div key={label} className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 text-[#6a7789]">{label}</dt>
                  <dd className="min-w-0 text-right font-medium break-words text-[#20242d]">{value}</dd>
                </div>
              ),
          )}
        </dl>
        {WITH_INVOICE.includes(invoice.status) && <DownloadPdfButton label="Unduh Invoice" onDownload={() => downloadBill(invoice)} />}
      </section>
      <img src={logo} alt="Luma" className="mx-auto h-5" />
    </>
  )
}

/** Money that goes back to the customer, so they know when to look for it */
const RefundNote = ({ refund: { amount, refunded_at } }: { refund: NonNullable<Invoice['refund']> }) => (
  <p className="rounded-2xl border border-[#f0f1f5] bg-white p-4 text-[13px] leading-[1.5] text-[#4d5057] sm:p-6">
    <b className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(Number(amount))}</b>{' '}
    {refunded_at ? `sudah dikembalikan ke rekening Anda, ${formatDay(refunded_at)}.` : 'kelebihan transfer Anda akan dikembalikan penjual.'}
  </p>
)

/** A payment that is already running, or a proof that is being checked, comes before choosing again */
function PaySection({ invoice }: { invoice: Invoice }) {
  const [isChanging, setIsChanging] = useState(false)
  const { payment, transfer } = invoice
  if (transfer && !transfer.reject_reason) return null
  if (!payment || isChanging) return <InvoicePayment invoice={invoice} onStarted={() => setIsChanging(false)} />

  return (
    <div className="flex flex-col gap-2">
      <OrderPayment order={{ payment, is_test: payment.is_test }} />
      <button type="button" onClick={() => setIsChanging(true)} className="h-10 text-sm font-semibold text-[#4e5bd6]">
        Ganti cara bayar
      </button>
    </div>
  )
}
