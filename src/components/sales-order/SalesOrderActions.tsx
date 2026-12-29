import { Check, Truck } from 'lucide-react'
import { acceptTransfer, confirmSalesOrder, type SalesOrder } from '../../api/salesOrder'
import { deliveryProgress } from '../delivery-order/deliveryProgress'
import { isTransferToCheck } from '../toko/orderStatus'
import type { RefusalKind } from './ReasonDialog'

export type OrderAction = (id: string) => Promise<SalesOrder>

type Step = { refuse?: { kind: RefusalKind; label: string }; accept?: { action: OrderAction; label: string } }

/** What the supplier can do now. An order is never marked as paid here without a transfer proof */
function nextStep(order: SalesOrder): Step | null {
  if (order.status === 'waiting') return { refuse: { kind: 'reject', label: 'Tolak' }, accept: { action: confirmSalesOrder, label: 'Terima Pesanan' } }
  if (isTransferToCheck(order)) return { refuse: { kind: 'transfer', label: 'Tidak Sesuai' }, accept: { action: acceptTransfer, label: 'Bukti Sesuai' } }
  if (order.status === 'confirmed') return { refuse: { kind: 'cancel', label: 'Batalkan Pesanan' } }
  return null
}

type SalesOrderActionsProps = { order: SalesOrder; isPending: boolean; onAct: (action: OrderAction) => void; onRefuse: (kind: RefusalKind) => void; onDeliver: () => void }

export function SalesOrderActions({ order, isPending, onAct, onRefuse, onDeliver }: SalesOrderActionsProps) {
  if (order.status === 'paid') return <DeliverButton order={order} onDeliver={onDeliver} />
  const step = nextStep(order)
  if (!step) return null
  const { refuse, accept } = step

  return (
    <div className="flex w-full gap-3">
      {refuse && (
        <button type="button" onClick={() => onRefuse(refuse.kind)} disabled={isPending} className="h-11 flex-1 rounded-xl border border-[#f2c7ce] bg-white px-3 text-sm font-semibold text-[#d1293d] hover:bg-[#fdedef]">
          {refuse.label}
        </button>
      )}
      {accept && (
        <button type="button" onClick={() => onAct(accept.action)} disabled={isPending} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#4e5bd6] px-3 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:opacity-60">
          <Check size={18} />
          {isPending ? 'Menyimpan...' : accept.label}
        </button>
      )}
    </div>
  )
}

/** Everything can already be on its way while the signed notes are not back yet */
function DeliverButton({ order, onDeliver }: { order: SalesOrder; onDeliver: () => void }) {
  const progress = deliveryProgress(order.items, order.deliveries)
  if (progress.every(({ rest }) => rest <= 0)) return null
  const isFirst = progress.every(({ shipped }) => shipped === 0)
  return (
    <button
      type="button"
      onClick={onDeliver}
      className={`flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[#4e5bd6] px-3 text-sm font-semibold ${isFirst ? 'bg-[#4e5bd6] text-white hover:bg-[#3f4bc0]' : 'bg-white text-[#4e5bd6] hover:bg-[#f7f8fc]'}`}
    >
      <Truck size={18} />
      {isFirst ? 'Buat DO' : 'Buat DO untuk Sisanya'}
    </button>
  )
}
