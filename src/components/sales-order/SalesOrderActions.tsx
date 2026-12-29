import { Check, Truck } from 'lucide-react'
import type { SalesOrder } from '../../api/salesOrder'
import { deliveryProgress } from '../delivery-order/deliveryProgress'
import PanelButton from '../global/PanelButton'
import { isTransferToCheck } from '../toko/orderStatus'

/** What the buttons at the bottom open; a transfer or a delivery is refused where it is shown */
export type OrderStep = 'confirm' | 'reject' | 'cancel' | 'deliver'

type SalesOrderActionsProps = { order: SalesOrder; onStep: (step: OrderStep) => void }

/** What the supplier can do now. A transfer proof is checked in its own card first */
export function SalesOrderActions({ order, onStep }: SalesOrderActionsProps) {
  if (order.status === 'paid') return <DeliverButton order={order} onDeliver={() => onStep('deliver')} />
  if (order.status === 'waiting') {
    return (
      <div className="flex w-full gap-3">
        <RefuseButton label="Tolak" onClick={() => onStep('reject')} />
        <PanelButton icon={<Check size={18} />} onClick={() => onStep('confirm')}>
          Terima Pesanan
        </PanelButton>
      </div>
    )
  }
  if (order.status === 'confirmed' && !isTransferToCheck(order)) return <RefuseButton label="Batalkan Pesanan" onClick={() => onStep('cancel')} />
  return null
}

const RefuseButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="h-11 flex-1 rounded-xl border border-[#f2c7ce] bg-white px-3 text-sm font-semibold text-[#d1293d] hover:bg-[#fdedef]">
    {label}
  </button>
)

/** Everything can already be on its way while the signed notes are not back yet */
function DeliverButton({ order, onDeliver }: { order: SalesOrder; onDeliver: () => void }) {
  const progress = deliveryProgress(order)
  // The rest of the bill comes before the goods
  const mustPayFirst = !order.paid_at && order.balance_due !== 'after_delivery'
  if (mustPayFirst || progress.every(({ rest }) => rest <= 0)) return null
  const isFirst = progress.every(({ shipped }) => shipped === 0)
  return (
    <PanelButton isOutlined={!isFirst} icon={<Truck size={18} />} onClick={onDeliver} disabled={order.hold !== null}>
      {isFirst ? 'Buat DO' : 'Buat DO untuk Sisanya'}
    </PanelButton>
  )
}
