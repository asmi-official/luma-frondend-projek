import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { creditChoicesOptions, type CreditChoice, type CreditNote, type CreditType } from '../../api/creditNote'
import DrawerPanel from '../global/DrawerPanel'
import { CreditNoteForm } from './CreditNoteForm'
import { CreditReason } from './CreditReason'
import { PickSalesOrder } from './PickSalesOrder'

type CreditFlowProps = { branchId: string; onClose: () => void; onSaved: (note: CreditNote) => void }

/** Why first, then which order, then how much */
export function CreditFlow({ branchId, onClose, onSaved }: CreditFlowProps) {
  const [type, setType] = useState<CreditType | null>(null)
  const [order, setOrder] = useState<CreditChoice | null>(null)
  if (!type) return <CreditReason onPick={setType} onClose={onClose} />
  if (!order) return <PickSalesOrder branchId={branchId} type={type} onPick={setOrder} onClose={onClose} />
  return <CreditNoteForm order={order} type={type} note={null} onClose={onClose} onSaved={onSaved} />
}

/** A note the customer wants changed, with its order as it is now */
export function ReviseCredit({ note, onClose }: { note: CreditNote; onClose: () => void }) {
  const { data, isPending } = useQuery({ ...creditChoicesOptions({ company_id: note.company_id, search: note.sales_order.so_no, page: 1, limit: 5 }), gcTime: 0 })
  const order = data?.data.find(({ id }) => id === note.sales_order_id)
  if (order) return <CreditNoteForm order={order} type={note.type} note={note} onClose={onClose} onSaved={onClose} />
  return (
    <DrawerPanel open onClose={onClose} title="Ubah Credit Note">
      <p className="px-6 py-14 text-center text-sm text-[#6a7789]">{isPending ? 'Memuat Sales Order...' : 'Sales Order ini sudah tidak bisa diberi credit note, misalnya karena batal.'}</p>
    </DrawerPanel>
  )
}
