import { TriangleAlert } from 'lucide-react'
import type { PurchasePayment } from '../../api/purchaseOrder'
import { formatDateTime } from '../../utils/date'

/** What the supplier said when the money was not in their account */
export function DeniedNote({ payment: { denied_by, denied_at, denied_note } }: { payment: PurchasePayment }) {
  return (
    <div className="flex gap-2.5 rounded-lg border border-[#f0c795] bg-[#fff4e8] px-3 py-2.5 text-[13px] leading-[1.5] text-[#7a4407]">
      <TriangleAlert size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0 break-words">
        <p className="font-semibold">{denied_by}: uangnya belum masuk</p>
        <p>"{denied_note}"</p>
        <p className="text-xs">{formatDateTime(denied_at!)}</p>
      </div>
    </div>
  )
}
