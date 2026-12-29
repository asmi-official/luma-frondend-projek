import { useMutation } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { downloadDeliveryNote, type DeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { FormErrorMessage } from '../global/FormDrawer'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { DELIVERY_STATUS, describeDeliveryItems } from './deliveryProgress'
import { OriginalNote } from './OriginalNote'
import { ReceiptCheck } from './ReceiptCheck'
import { ShippingSteps } from './ShippingSteps'
import { SignedNote } from './SignedNote'

type DeliveryCardProps = { order: SalesOrder; delivery: DeliveryOrder; onUpdated: (order: SalesOrder) => void }

/** One delivery and its next step, until the customer has signed for it */
export function DeliveryCard({ order, delivery, onUpdated }: DeliveryCardProps) {
  const { status, do_no, courier } = delivery
  const isOpen = status === 'shipping' || status === 'checking'
  const { label, tone } = DELIVERY_STATUS[status]

  return (
    <section className={`flex flex-col gap-3 rounded-xl border p-4 ${isOpen ? 'border-[#4e5bd6]' : 'border-[#ebedf1]'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold break-all text-[#20242d]">{do_no}</h3>
        <StatusPill tone={tone}>{label}</StatusPill>
      </div>
      <DeliveryFacts order={order} delivery={delivery} />
      <DeliveryRecord delivery={delivery} />
      {status === 'checking' && <ReceiptCheck order={order} delivery={delivery} onUpdated={onUpdated} />}
      {status === 'received' && (
        <>
          <SignedNote url={delivery.receipt_url!} />
          <p className="text-[13px] font-medium text-[#17734a]">
            Diterima {delivery.recipient_name}, {formatDay(delivery.received_at!)}
          </p>
        </>
      )}
      {status !== 'cancelled' && <NoteDownload orderId={order.id} delivery={delivery} />}
      {status === 'shipping' && <ShippingSteps order={order} delivery={delivery} onUpdated={onUpdated} />}
      {status === 'received' && courier && <OriginalNote orderId={order.id} delivery={delivery} onUpdated={onUpdated} />}
    </section>
  )
}

function DeliveryFacts({ order, delivery }: { order: SalesOrder; delivery: DeliveryOrder }) {
  const { created_at, sender_name, recipient_name, courier, driver_phone, vehicle_no, shipping_paid_by, shipping_cost } = delivery
  const people = [formatDay(created_at), !courier && sender_name && `dibawa ${sender_name}`, `penerima ${recipient_name}`].filter(Boolean).join(', ')
  return (
    <div className="text-[13px] leading-[1.5] break-words text-[#6a7789]">
      <p>{people}</p>
      <p>{describeDeliveryItems(delivery, order.items)}</p>
      {courier && (
        <>
          <p>
            {courier}: {[sender_name, driver_phone, vehicle_no].join(', ')}
          </p>
          <p>{shipping_paid_by === 'company' ? `Ongkir ${formatRupiahWithPrefix(Number(shipping_cost))} ditanggung penjual` : 'Ongkir ditanggung customer'}</p>
        </>
      )}
    </div>
  )
}

const formatStep = (iso: string) => `${new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })} WIB`

/** Who answers for each step of the document, and when */
function DeliveryRecord({ delivery: { created_at, issued_by, received_at, received_by, cancelled_at, cancelled_by, cancel_reason } }: { delivery: DeliveryOrder }) {
  const steps = [
    issued_by && `Diterbitkan ${issued_by}, ${formatStep(created_at)}`,
    received_by && received_at && `Diselesaikan ${received_by}, ${formatStep(received_at)}`,
    cancelled_by && cancelled_at && `Dibatalkan ${cancelled_by}, ${formatStep(cancelled_at)}`,
    cancel_reason && `Alasan: ${cancel_reason}`,
  ].filter(Boolean)
  if (steps.length === 0) return null
  return (
    <ul className="rounded-lg bg-[#fafafb] px-3 py-2 text-xs leading-[1.6] break-words text-[#5d6979]">
      {steps.map((step) => (
        <li key={step as string}>{step}</li>
      ))}
    </ul>
  )
}

function NoteDownload({ orderId, delivery }: { orderId: string; delivery: DeliveryOrder }) {
  const download = useMutation({ mutationFn: downloadDeliveryNote })
  return (
    <>
      <FormErrorMessage message={download.isError ? 'Surat jalan gagal diunduh. Silakan coba lagi.' : null} />
      <button
        type="button"
        onClick={() => download.mutate({ orderId, delivery })}
        disabled={download.isPending}
        className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#4e5bd6] bg-white px-3 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:opacity-60"
      >
        <Download size={18} />
        {download.isPending ? 'Mengunduh...' : 'Unduh Surat Jalan'}
      </button>
      {delivery.courier && delivery.status === 'shipping' && <p className="text-[13px] leading-[1.5] text-[#6a7789]">Cetak 2 lembar untuk dibawa driver: 1 untuk customer, 1 milik Anda.</p>}
    </>
  )
}
