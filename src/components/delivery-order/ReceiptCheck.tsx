import { useState } from 'react'
import { acceptDeliveryReceipt, type DeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import EvidencePhoto from '../global/EvidencePhoto'
import { FormErrorMessage } from '../global/FormDrawer'
import { ReasonDialog } from '../sales-order/ReasonDialog'
import { formatDay } from '../toko/orderStatus'
import type { DeliverySource } from './deliveryProgress'
import { useDeliveryAction } from './useDeliveryAction'

type ReceiptCheckProps = { order: DeliverySource; delivery: DeliveryOrder; onUpdated: (order: SalesOrder) => void }

/** The supplier compares the customer's photo with the delivery before it counts as received */
export function ReceiptCheck({ order, delivery, onUpdated }: ReceiptCheckProps) {
  const [isRefusing, setIsRefusing] = useState(false)
  const accept = useDeliveryAction(acceptDeliveryReceipt, onUpdated)

  return (
    <>
      <EvidencePhoto url={delivery.receipt_url!} title="Foto surat jalan" />
      <div className="text-[13px] leading-[1.5]">
        <p className="font-semibold text-[#20242d]">Foto dari customer, {formatDay(delivery.receipt_uploaded_at!)}</p>
        <p className="text-[#6a7789]">Cek nomor DO, jumlah barang, dan tanda tangan penerimanya.</p>
      </div>
      <FormErrorMessage message={accept.isError ? getApiErrorMessage(accept.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
      <div className="grid grid-cols-2 gap-3 text-sm font-semibold">
        <button type="button" onClick={() => setIsRefusing(true)} disabled={accept.isPending} className="h-11 rounded-xl border border-[#d1293d] text-[#d1293d] hover:bg-[#fdedef] disabled:opacity-60">
          Tidak Sesuai
        </button>
        <button type="button" onClick={() => accept.mutate({ orderId: order.id, id: delivery.id })} disabled={accept.isPending} className="h-11 rounded-xl bg-[#4e5bd6] text-white hover:bg-[#3f4bc0] disabled:opacity-60">
          {accept.isPending ? 'Menyimpan...' : 'Foto Sesuai'}
        </button>
      </div>
      {isRefusing && <ReasonDialog kind="receipt" order={order} delivery={delivery} onClose={() => setIsRefusing(false)} onDone={onUpdated} />}
    </>
  )
}
