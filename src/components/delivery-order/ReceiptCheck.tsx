import { useState } from 'react'
import { acceptDeliveryReceipt, type DeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import EvidencePhoto from '../global/EvidencePhoto'
import PanelButton from '../global/PanelButton'
import { ReasonDialog } from '../sales-order/ReasonDialog'
import { formatDay } from '../toko/orderStatus'
import type { DeliverySource } from './deliveryProgress'
import { ReceiptDialog } from './ReceiptDialog'
import { useDeliveryAction } from './useDeliveryAction'

type ReceiptCheckProps = { order: DeliverySource; delivery: DeliveryOrder; onUpdated: (order: SalesOrder) => void }

/** The supplier compares the customer's photo with the delivery before it counts as received */
export function ReceiptCheck({ order, delivery, onUpdated }: ReceiptCheckProps) {
  const [step, setStep] = useState<'check' | 'refuse' | null>(null)
  const accept = useDeliveryAction(acceptDeliveryReceipt, onUpdated)
  const close = () => setStep(null)

  return (
    <>
      <p className="text-[13px] leading-[1.5] text-[#6a7789]">Customer mengirim foto surat jalan, {formatDay(delivery.receipt_uploaded_at!)}. Cocokkan dulu supaya DO selesai.</p>
      <div className="flex">
        <PanelButton onClick={() => setStep('check')}>Cek Penerimaan</PanelButton>
      </div>
      {step === 'check' && (
        <ReceiptDialog order={order} delivery={delivery} onSend={(handover) => accept.mutateAsync({ orderId: order.id, id: delivery.id, ...handover })} onClose={close}>
          <EvidencePhoto url={delivery.receipt_url!} title="Foto surat jalan" />
          <div className="text-[13px] leading-[1.5] text-[#6a7789]">
            <p>Cocokkan nomor DO, jumlah, dan tanda tangannya.</p>
            <button type="button" onClick={() => setStep('refuse')} className="-ml-1 h-9 px-1 font-semibold text-[#d1293d]">
              Foto tidak jelas, minta foto baru
            </button>
          </div>
        </ReceiptDialog>
      )}
      {step === 'refuse' && <ReasonDialog kind="receipt" order={order} delivery={delivery} onClose={close} onDone={onUpdated} />}
    </>
  )
}
