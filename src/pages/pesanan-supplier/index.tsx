import { Ban, CircleCheck, ClipboardList, Clock } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { downloadSupplierOrder, isSupplierOrderMissing, useSupplierOrder, type SupplierOrder as Order } from '../../api/supplierOrder'
import logo from '../../assets/logo.svg'
import DownloadPdfButton from '../../components/document/DownloadPdfButton'
import { ScheduleCard } from '../../components/payment-terms/ScheduleCard'
import SupplierAnswerForm from '../../components/supplier-order/SupplierAnswerForm'
import LoadState from '../../components/toko/LoadState'
import { formatDay } from '../../components/toko/orderStatus'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'
import { formatQuantity } from '../../utils/quantity'

const AMBER = 'text-[#b5650a]'
const GREEN = 'text-[#149042]'
const RED = 'text-[#d1293d]'

function describe({ status, approved_at, approved_by, change_requested_at, change_request, received_at, cancel_reason, branch }: Order) {
  if (status === 'cancelled') return { title: 'Pesanan dibatalkan', description: cancel_reason ?? `Tanyakan ke ${branch.name}.`, icon: Ban, color: RED }
  if (approved_at) return { title: 'PO ini sudah resmi', description: `Disetujui ${approved_by}, ${formatDateTime(approved_at)}`, icon: CircleCheck, color: GREEN }
  if (status === 'received') return { title: 'Barang sudah diterima', description: `Selesai ${formatDay(received_at!)}. Terima kasih.`, icon: CircleCheck, color: GREEN }
  if (change_requested_at) return { title: 'Permintaan Anda terkirim', description: `"${change_request}" sudah kami teruskan. Tunggu kabar dari ${branch.name}. Kalau PO ini sudah cocok, Anda tetap bisa menyetujuinya.`, icon: Clock, color: AMBER }
  return { title: 'Sanggupi pesanan ini?', description: `Dari ${branch.name}`, icon: ClipboardList, color: AMBER }
}

/** What a supplier opens from WhatsApp: check the order, then agree or ask for a change */
export default function SupplierOrder() {
  const { orderId = '' } = useParams()
  const { data: order, isPending, error, refetch } = useSupplierOrder(orderId)

  return (
    <main className="min-h-dvh bg-[#f7f8fc] px-4 py-6">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-4">
        {order ? (
          <OrderDetail order={order} />
        ) : (
          <LoadState isPending={isPending} isMissing={isSupplierOrderMissing(error)} onRetry={() => void refetch()} subject="Pesanan" missingHint="Periksa lagi link-nya, atau tanyakan ke pemesannya." />
        )}
        <img src={logo} alt="Luma" className="mx-auto h-5" />
      </div>
    </main>
  )
}

function OrderDetail({ order }: { order: Order }) {
  const { title, description, icon: Icon, color } = describe(order)
  const { bank, note, total, needed_date, delivery_address, approved_at, status } = order
  const canAnswer = !approved_at && (status === 'ordered' || status === 'partial')
  const facts = [
    ['Total', formatRupiahWithPrefix(total)],
    ['Dibutuhkan', formatDay(needed_date)],
    ['Dikirim ke', delivery_address],
    ['Dibayar ke', `${bank.name} ${bank.account_no} a.n. ${bank.account_name}`],
    ['Catatan', note],
  ]

  return (
    <>
      <header className="flex flex-col items-center gap-1 rounded-2xl bg-white px-4 py-6 text-center">
        <p className="text-sm font-medium break-all text-[#6a7789]">{order.po_no}</p>
        <Icon size={36} className={`my-1 ${color}`} />
        <h1 className="text-xl font-bold text-[#20242d]">{title}</h1>
        <p className="max-w-full text-[13px] leading-[1.5] break-words text-[#6a7789]">{description}</p>
      </header>

      <section className="flex flex-col gap-3 rounded-2xl border border-[#f0f1f5] bg-white p-4 text-[13px] leading-[1.5] sm:p-6">
        <h2 className="text-base font-semibold text-[#20242d]">Yang dipesan</h2>
        <ul className="flex flex-col gap-2">
          {order.items.map(({ id, name, quantity, unit, price }) => (
            <li key={id} className="flex justify-between gap-4 font-medium text-[#20242d]">
              <span className="min-w-0 break-words">{name}</span>
              <span className="shrink-0 text-right">
                {formatQuantity(quantity)} {unit}
                <span className="block font-normal text-[#6a7789]">x {formatRupiahWithPrefix(price)}</span>
              </span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-2 border-t border-dashed border-[#e4e6ed] pt-3">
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
        {status !== 'cancelled' && <DownloadPdfButton label="Unduh PDF" onDownload={() => downloadSupplierOrder(order)} />}
        {approved_at && <p className="text-center text-[#6a7789]">Cantumkan nomor PO ini di surat jalan. Link ini tetap bisa dibuka kapan saja.</p>}
      </section>

      {order.payment_term !== 'full' && status !== 'cancelled' && <ScheduleCard schedule={order.schedule.map((row) => ({ ...row, paid_at: null }))} />}

      {canAnswer && <SupplierAnswerForm order={order} />}
    </>
  )
}
