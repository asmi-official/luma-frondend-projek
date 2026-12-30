import { downloadDeliveryNote, type DeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import DownloadPdfButton from '../document/DownloadPdfButton'
import DocumentRecord from '../global/DocumentRecord'
import EvidencePhoto from '../global/EvidencePhoto'
import StatusPill from '../global/StatusPill'
import StockChanges from '../global/StockChanges'
import { formatDay } from '../toko/orderStatus'
import { DeliveryDocument } from './DeliveryDocument'
import { deliveryStatusOf, describeDeliveryItems, stockTaken, type DeliverySource } from './deliveryProgress'
import { GoodsOutcome } from './GoodsOutcome'
import { OriginalNote } from './OriginalNote'
import { ReceiptCheck } from './ReceiptCheck'
import { ShippingSteps } from './ShippingSteps'

type DeliveryCardProps = { order: DeliverySource; delivery: DeliveryOrder; onUpdated: (order: SalesOrder) => void }

/** One delivery and its next step, until the customer has signed for it */
export function DeliveryCard({ order, delivery, onUpdated }: DeliveryCardProps) {
  const { status, do_no, courier } = delivery
  const isOpen = status === 'shipping' || status === 'checking'
  const { label, tone } = deliveryStatusOf(delivery)

  return (
    <section className={`flex flex-col gap-3 rounded-xl border p-4 ${isOpen ? 'border-[#4e5bd6]' : 'border-[#ebedf1]'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold break-all text-[#20242d]">{do_no}</h3>
        <StatusPill tone={tone}>{label}</StatusPill>
      </div>
      <DeliveryFacts order={order} delivery={delivery} />
      {status !== 'cancelled' && <StockChanges title="Stok berkurang" changes={stockTaken(delivery, order.items)} />}
      <DocumentRecord
        steps={[
          { label: 'Diterbitkan', by: delivery.issued_by, at: delivery.created_at },
          { label: 'Diselesaikan', by: delivery.received_by, at: delivery.received_at },
          { label: 'Dibatalkan', by: delivery.cancelled_by, at: delivery.cancelled_at },
        ]}
        reason={delivery.cancel_reason ?? delivery.shortage_reason}
      />
      <GoodsOutcome order={order} delivery={delivery} />
      {status === 'checking' && <ReceiptCheck order={order} delivery={delivery} onUpdated={onUpdated} />}
      {status === 'received' && (
        <>
          <EvidencePhoto url={delivery.receipt_url!} title="Foto surat jalan" />
          <p className="text-[13px] font-medium text-[#17734a]">
            Diterima {delivery.recipient_name}, {formatDay(delivery.received_at!)}
          </p>
        </>
      )}
      {status === 'received' ? <DeliveryDocument order={order} delivery={delivery} onUpdated={onUpdated} /> : status !== 'cancelled' && <NoteDownload orderId={order.id} delivery={delivery} />}
      {status === 'shipping' && <ShippingSteps order={order} delivery={delivery} onUpdated={onUpdated} />}
      {status === 'received' && courier && <OriginalNote orderId={order.id} delivery={delivery} onUpdated={onUpdated} />}
    </section>
  )
}

function DeliveryFacts({ order, delivery }: { order: DeliverySource; delivery: DeliveryOrder }) {
  const { created_at, sender_name, recipient_name, courier, driver_phone, vehicle_no, shipping_paid_by, shipping_cost } = delivery
  const people = [formatDay(created_at), !courier && sender_name && `dibawa ${sender_name}`, `penerima ${recipient_name}`].filter(Boolean).join(', ')
  return (
    <div className="text-[13px] leading-[1.5] break-words text-[#6a7789]">
      <p>{people}</p>
      <p>{describeDeliveryItems(delivery, order.items)}</p>
      {delivery.return_order_id && <p className="font-medium text-[#4e5bd6]">Barang pengganti return, tanpa tagihan</p>}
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

function NoteDownload({ orderId, delivery }: { orderId: string; delivery: DeliveryOrder }) {
  return (
    <>
      <DownloadPdfButton label="Unduh Surat Jalan" onDownload={() => downloadDeliveryNote({ orderId, delivery })} />
      {delivery.courier && delivery.status === 'shipping' && <p className="text-[13px] leading-[1.5] text-[#6a7789]">Cetak 2 lembar untuk dibawa driver: 1 untuk customer, 1 milik Anda.</p>}
    </>
  )
}
