import { useState } from 'react'
import { cancelDeliveryOrder, type DeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import MadeQuestion from '../global/MadeQuestion'
import ReasonForm from '../global/ReasonForm'
import StockChanges from '../global/StockChanges'
import { stockReturned, type DeliverySource } from './deliveryProgress'
import { everythingReturned, sentLines, type Outcomes } from './handover'
import { OutcomeFields } from './OutcomeFields'
import { useDeliveryAction } from './useDeliveryAction'

type CancelDeliveryProps = { order: DeliverySource; delivery: DeliveryOrder; onClose: () => void; onDone: (order: SalesOrder) => void }

/** Calls a delivery off: what came back in good condition is in stock again, and the materials of what was not made yet */
export function CancelDelivery({ order, delivery, onClose, onDone }: CancelDeliveryProps) {
  const [isMade, setIsMade] = useState<boolean | null>(null)
  const [outcomes, setOutcomes] = useState<Outcomes | null>(null)
  const cancel = useDeliveryAction(cancelDeliveryOrder, onDone)
  const madeIds = delivery.items.filter(({ made_to_order }) => made_to_order).map(({ sales_order_item_id }) => sales_order_item_id)
  const madeNames = order.items.filter(({ id }) => madeIds.includes(id)).map(({ product_name }) => product_name)

  const lines = sentLines(delivery, order).filter(({ hasStock }) => hasStock)
  const all = everythingReturned(lines)
  const returned = Object.fromEntries(Object.entries(outcomes ?? all).map(([id, outcome]) => [id, outcome.returned]))

  return (
    <ReasonForm
      title="Batalkan DO Ini?"
      subtitle={delivery.do_no}
      submitLabel="Ya, Batalkan"
      placeholder="Contoh: toko tutup, barangnya dibawa pulang"
      hint="Tersimpan bersama DO ini dan tidak bisa dihapus. Jumlahnya bisa dikirim lagi dengan DO baru, dan surat jalan yang sudah dicetak jangan dipakai lagi."
      isIncomplete={madeNames.length > 0 && isMade === null}
      onSend={(reason) =>
        cancel.mutateAsync({ orderId: order.id, id: delivery.id, reason, is_made: isMade ?? undefined, items: outcomes ? lines.map(({ id }) => ({ item_id: id, returned: returned[id] })) : undefined })
      }
      onClose={onClose}
      lead={lines.length > 0 && <OutcomeFields kind="cancel" lines={lines} value={outcomes} initial={all} onChange={setOutcomes} />}
    >
      {madeNames.length > 0 && <MadeQuestion names={madeNames} value={isMade} onChange={setIsMade} />}
      <StockChanges title="Stok akan kembali" changes={stockReturned(delivery, order.items, returned)} />
    </ReasonForm>
  )
}
