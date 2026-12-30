import { Ban, CircleCheck, Clock, TriangleAlert, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { downloadSupplierPayment, isSupplierPaymentMissing, useSupplierPayment, type SupplierPayment as Payment } from '../../api/supplierPayment'
import logo from '../../assets/logo.svg'
import DownloadPdfButton from '../../components/document/DownloadPdfButton'
import EvidencePhoto from '../../components/global/EvidencePhoto'
import { PAYMENT_KIND_LABEL } from '../../components/purchase-order/paymentStatus'
import SupplierPaymentForm from '../../components/supplier-payment/SupplierPaymentForm'
import LoadState from '../../components/toko/LoadState'
import { formatDay } from '../../components/toko/orderStatus'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'

const AMBER = 'text-[#b5650a]'
const GREEN = 'text-[#149042]'
const RED = 'text-[#d1293d]'

function describe({ state, kind, branch, is_auto_confirmed, received_at, received_by, denied_note, cancel_reason }: Payment) {
  if (state === 'cancelled') return { description: `Pembayaran ini dibatalkan ${branch.name}: ${cancel_reason}`, icon: Ban, color: RED }
  if (is_auto_confirmed) return { description: `Ditutup otomatis ${formatDateTime(received_at!)} karena tidak ada jawaban. Kalau uangnya belum masuk, hubungi ${branch.name}.`, icon: CircleCheck, color: GREEN }
  if (state === 'received') return { description: `Sudah diterima, dipastikan ${received_by}, ${formatDateTime(received_at!)}`, icon: CircleCheck, color: GREEN }
  if (state === 'denied') return { description: `Jawaban Anda terkirim: "${denied_note}". Tunggu kabar dari ${branch.name}. Kalau uangnya sudah masuk, tekan Uang Sudah Diterima.`, icon: Clock, color: AMBER }
  return { description: `${PAYMENT_KIND_LABEL[kind]} dari ${branch.name}`, icon: Wallet, color: 'text-[#4e5bd6]' }
}

/** What a supplier opens from WhatsApp: check that the money arrived, then say so */
export default function SupplierPayment() {
  const { paymentId = '' } = useParams()
  const { data: payment, isPending, error, refetch } = useSupplierPayment(paymentId)

  return (
    <main className="min-h-dvh bg-[#f7f8fc] px-4 py-6">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-4">
        {payment ? (
          <PaymentDetail payment={payment} />
        ) : (
          <LoadState isPending={isPending} isMissing={isSupplierPaymentMissing(error)} onRetry={() => void refetch()} subject="Bukti pembayaran" missingHint="Periksa lagi link-nya, atau tanyakan ke pengirimnya." />
        )}
        <img src={logo} alt="Luma" className="mx-auto h-5" />
      </div>
    </main>
  )
}

function PaymentDetail({ payment }: { payment: Payment }) {
  const { description, icon: Icon, color } = describe(payment)
  const { state, amount, remaining, paid_date, bank, proof, auto_confirm_at, bill_total, deductions } = payment
  const canAnswer = state === 'waiting' || state === 'denied'
  // Why the transfer is less than the order, so both parties read the same
  const bill: [string, ReactNode][] = [
    ['Nilai PO', formatRupiahWithPrefix(bill_total + deductions.reduce((sum, { amount }) => sum + amount, 0))],
    ...deductions.map(({ kind, no, name, amount }): [string, ReactNode] => [
      `Dipotong ${kind === 'return' ? 'return' : 'debit note'}`,
      <>
        -{formatRupiahWithPrefix(amount)}
        <span className="block font-normal text-[#6a7789]">{no}</span>
        {name && <span className="block font-normal text-[#6a7789]">{name}</span>}
      </>,
    ]),
    ['Yang harus dibayar', formatRupiahWithPrefix(bill_total)],
  ]
  const facts: [string, ReactNode][] = [
    ...(deductions.length > 0 ? bill : []),
    ['Masuk ke', `${bank.name} ${bank.account_no}`],
    ['Atas nama', bank.account_name],
    ['Tanggal transfer', formatDay(paid_date)],
    ['Sisa setelah ini', remaining > 0 ? formatRupiahWithPrefix(remaining) : 'Tidak ada, lunas'],
  ]

  return (
    <>
      <header className="flex flex-col items-center gap-1 rounded-2xl bg-white px-4 py-6 text-center">
        <p className="text-sm font-medium break-all text-[#6a7789]">{payment.po_no}</p>
        <Icon size={36} className={`my-1 ${color}`} />
        <h1 className="text-2xl font-bold text-[#20242d]">{formatRupiahWithPrefix(amount)}</h1>
        <p className="max-w-full text-[13px] leading-[1.5] break-words text-[#6a7789]">{description}</p>
      </header>

      {state === 'waiting' && auto_confirm_at && (
        <section role="alert" className="flex gap-3 rounded-2xl border border-[#f0c795] bg-[#fff4e8] p-4 text-[13px] leading-[1.5] text-[#7a4407]">
          <TriangleAlert size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Jawab sebelum {formatDateTime(auto_confirm_at)}</p>
            <p>Batasnya 3 hari. Lewat dari itu pembayaran ini ditutup otomatis dan uangnya dianggap sudah Anda terima.</p>
          </div>
        </section>
      )}

      <section className="flex flex-col gap-3 rounded-2xl border border-[#f0f1f5] bg-white p-4 text-[13px] leading-[1.5] sm:p-6">
        <dl className="flex flex-col gap-2">
          {facts.map(([label, value], index) => (
            <div key={index} className="flex items-start justify-between gap-4">
              <dt className="shrink-0 text-[#6a7789]">{label}</dt>
              <dd className="min-w-0 text-right font-medium break-words text-[#20242d]">{value}</dd>
            </div>
          ))}
        </dl>
        <h2 className="border-t border-dashed border-[#e4e6ed] pt-3 text-sm font-semibold text-[#20242d]">Bukti transfer</h2>
        <EvidencePhoto url={proof.url} title="Bukti transfer" />
        <p className="text-center text-[#6a7789]">Tekan untuk memperbesar</p>
        {state !== 'cancelled' && <DownloadPdfButton label="Unduh PDF" onDownload={() => downloadSupplierPayment(payment)} />}
      </section>

      {canAnswer && <SupplierPaymentForm payment={payment} />}
    </>
  )
}
