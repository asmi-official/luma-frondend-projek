import { useState } from 'react'
import { cancelDeliveryOrder, type DeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import MadeQuestion from '../global/MadeQuestion'
import ReasonForm from '../global/ReasonForm'
import StockChanges from '../global/StockChanges'
import { stockReturned, type DeliverySource } from './deliveryProgress'
import { useDeliveryAction } from './useDeliveryAction'

type CancelDeliveryProps = { order: DeliverySource; delivery: DeliveryOrder; onClose: () => void; onDone: (order: SalesOrder) => void }

/** Calls a delivery off: the products go back into the stock, or their materials when they were not made yet */
export function CancelDelivery({ order, delivery, onClose, onDone }: CancelDeliveryProps) {
  const [isMade, setIsMade] = useState<boolean | null>(null)
  const cancel = useDeliveryAction(cancelDeliveryOrder, onDone)
  const madeIds = delivery.items.filter(({ made_to_order }) => made_to_order).map(({ sales_order_item_id }) => sales_order_item_id)
  const madeNames = order.items.filter(({ id }) => madeIds.includes(id)).map(({ product_name }) => product_name)

  return (
    <ReasonForm
      title="Batalkan DO Ini?"
      subtitle={delivery.do_no}
      submitLabel="Ya, Batalkan"
      placeholder="Contoh: drivernya ganti"
      hint="Tersimpan bersama DO ini dan tidak bisa dihapus. Jumlahnya bisa dikirim lagi dengan DO baru, dan surat jalan yang sudah dicetak jangan dipakai lagi."
      isIncomplete={madeNames.length > 0 && isMade === null}
      onSend={(reason) => cancel.mutateAsync({ orderId: order.id, id: delivery.id, reason, is_made: isMade ?? undefined })}
      onClose={onClose}
    >
      {madeNames.length > 0 && <MadeQuestion names={madeNames} value={isMade} onChange={setIsMade} />}
      <StockChanges title="Stok akan kembali" changes={stockReturned(delivery, order.items)} />
    </ReasonForm>
  )
}
