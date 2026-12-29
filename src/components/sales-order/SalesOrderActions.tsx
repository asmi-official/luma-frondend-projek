import { Check } from 'lucide-react'
import { acceptTransfer, confirmSalesOrder, sendSalesOrder, type SalesOrder } from '../../api/salesOrder'
import { isTransferToCheck } from '../toko/orderStatus'
import type { RefusalKind } from './ReasonDialog'

export type OrderAction = (id: string) => Promise<SalesOrder>

type Step = { refuse?: { kind: RefusalKind; label: string }; accept?: { action: OrderAction; label: string } }

/** What the supplier can do now. An order is never marked as paid here without a transfer proof */
function nextStep(order: SalesOrder): Step | null {
  if (order.status === 'waiting') return { refuse: { kind: 'reject', label: 'Tolak' }, accept: { action: confirmSalesOrder, label: 'Terima Pesanan' } }
  if (isTransferToCheck(order)) return { refuse: { kind: 'transfer', label: 'Tidak Sesuai' }, accept: { action: acceptTransfer, label: 'Bukti Sesuai' } }
  if (order.status === 'confirmed') return { refuse: { kind: 'cancel', label: 'Batalkan Pesanan' } }
  if (order.status === 'paid') return { accept: { action: sendSalesOrder, label: 'Sudah Dikirim' } }
  return null
}

type SalesOrderActionsProps = { order: SalesOrder; isPending: boolean; onAct: (action: OrderAction) => void; onRefuse: (kind: RefusalKind) => void }

export function SalesOrderActions({ order, isPending, onAct, onRefuse }: SalesOrderActionsProps) {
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
