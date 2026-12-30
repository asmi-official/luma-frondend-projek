import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { downloadBill, isInvoiceMissing, useSalesInvoice, type SalesInvoice as Invoice } from '../../api/salesInvoice'
import logo from '../../assets/logo.svg'
import DownloadPdfButton from '../../components/document/DownloadPdfButton'
import OrderPayment from '../../components/pesanan-pelanggan/OrderPayment'
import { ScheduleCard } from '../../components/payment-terms/ScheduleCard'
import { isOverdue } from '../../components/payment-terms/terms'
import { headingOf } from '../../components/tagihan/invoiceHeading'
import InvoicePayment from '../../components/tagihan/InvoicePayment'
import TransferPayment from '../../components/tagihan/TransferPayment'
import { TermsApproval } from '../../components/tagihan/TermsApproval'
import CustomerDeliveries from '../../components/toko/CustomerDeliveries'
import CustomerReturns from '../../components/toko/CustomerReturns'
import LoadState from '../../components/toko/LoadState'
import OrderItems from '../../components/toko/OrderItems'
import { formatDay } from '../../components/toko/orderStatus'
import InfoNote from '../../components/global/InfoNote'
import PromoNote from '../../components/global/PromoNote'
import MoneySummary from '../../components/global/MoneySummary'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'

const WITH_INVOICE: Invoice['status'][] = ['confirmed', 'paid', 'sent']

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
  const { title, description, icon: Icon, color } = headingOf(invoice)
  const { terms, remaining, transferred, credit_amount } = invoice
  const hasSchedule = terms.payment_term !== 'full' && WITH_INVOICE.includes(invoice.status)
  const facts = [
    ['No. Sales Order', invoice.so_no],
    ['Tanggal pesan', formatDay(invoice.created_at)],
    ['Disetujui', terms.approved_at && `${terms.approved_by}, ${formatDay(terms.approved_at)}`],
    [terms.payment_term === 'full' ? 'Tanggal bayar' : 'Lunas', invoice.paid_at && formatDay(invoice.paid_at)],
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

      {hasSchedule && <ScheduleCard schedule={invoice.schedule} isOverdue={isOverdue({ paid_at: invoice.paid_at, due_date: terms.due_date })} />}
      {remaining > 0 && (transferred > 0 || Number(credit_amount) > 0) && <BillSummary invoice={invoice} />}
      {invoice.refund && <RefundNote refund={invoice.refund} />}
      {terms.needs_approval ? <TermsApproval invoice={invoice} /> : remaining > 0 && <PaySection invoice={invoice} />}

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

function BillSummary({ invoice: { total, credit_amount, transferred, remaining } }: { invoice: Invoice }) {
  const credit = Number(credit_amount)
  return (
    <MoneySummary
      rows={[['Tagihan', Number(total)], ...(credit > 0 ? [['Dipotong return', credit] as [string, number]] : []), ...(transferred > 0 ? [['Sudah diterima', transferred] as [string, number]] : [])]}
      total={['Sisa tagihan', remaining]}
    />
  )
}

/** Money that goes back to the customer, so they know when to look for it */
const RefundNote = ({ refund: { amount, refunded_at } }: { refund: NonNullable<Invoice['refund']> }) => (
  <p className="rounded-2xl border border-[#f0f1f5] bg-white p-4 text-[13px] leading-[1.5] text-[#4d5057] sm:p-6">
    <b className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(Number(amount))}</b>{' '}
    {refunded_at ? `sudah dikembalikan ke rekening Anda, ${formatDay(refunded_at)}.` : 'kelebihan transfer Anda akan dikembalikan penjual.'}
  </p>
)

/** Until when the price with the promo is certain */
const HoldNote = ({ hold: { until, is_lapsed } }: { hold: NonNullable<Invoice['promo_hold']> }) => (
  <PromoNote title={is_lapsed ? 'Jatah promo Anda sudah lepas' : `Harga promo berlaku sampai ${formatDateTime(until)}`}>
    {is_lapsed ? 'Sudah lebih dari 24 jam belum dibayar. Selama promonya masih tersisa, Anda tetap bisa membayar dengan harga ini.' : 'Lewat dari itu, jatah promonya boleh dipakai pembeli lain.'}
  </PromoNote>
)

/** Money that is already on its way still needs its proof */
function PromoGone({ invoice }: { invoice: Invoice }) {
  const [hasPaid, setHasPaid] = useState(false)
  const { transfer } = invoice.options
  return (
    <>
      <PromoNote title="Jatah promo Anda sudah dipakai pembeli lain">
        Pesanan ini belum dibayar dalam 24 jam. Jangan bayar dulu, hubungi {invoice.branch.name} untuk dibuatkan pesanan baru.
      </PromoNote>
      {transfer && !hasPaid && (
        <button type="button" onClick={() => setHasPaid(true)} className="h-10 text-sm font-semibold text-[#4e5bd6]">
          Sudah terlanjur transfer? Kirim buktinya
        </button>
      )}
      {transfer && hasPaid && (
        <section className="rounded-2xl border border-[#f0f1f5] bg-white pt-4">
          <TransferPayment invoice={invoice} account={transfer} />
        </section>
      )}
    </>
  )
}

/** A payment that is already running, or a proof that is being checked, comes before choosing again */
function PaySection({ invoice }: { invoice: Invoice }) {
  const [isChanging, setIsChanging] = useState(false)
  const { payment, transfer, status, promo_hold } = invoice
  if (transfer && !transfer.reject_reason) return null
  if (promo_hold?.is_gone) return <PromoGone invoice={invoice} />
  if (!payment || isChanging) {
    return (
      <>
        {promo_hold && <HoldNote hold={promo_hold} />}
        {status !== 'confirmed' && <InfoNote>Boleh dilunasi lebih cepat dari jadwalnya.</InfoNote>}
        <InvoicePayment invoice={invoice} onStarted={() => setIsChanging(false)} />
      </>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <OrderPayment order={{ payment, is_test: payment.is_test }} />
      <button type="button" onClick={() => setIsChanging(true)} className="h-10 text-sm font-semibold text-[#4e5bd6]">
        Ganti cara bayar
      </button>
    </div>
  )
}
