import { markOriginalNote, type DeliveryOrder } from '../../api/deliveryOrder'
import type { SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { FormErrorMessage } from '../global/FormDrawer'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { useDeliveryAction } from './useDeliveryAction'

type OriginalNoteProps = { orderId: string; delivery: DeliveryOrder; onUpdated: (order: SalesOrder) => void }

/** A driver rarely brings the signed paper back, so it is only kept track of */
export function OriginalNote({ orderId, delivery: { id, original_returned_at }, onUpdated }: OriginalNoteProps) {
  const mark = useDeliveryAction(markOriginalNote, onUpdated)
  const isReturned = original_returned_at !== null

  return (
    <div className="flex flex-col gap-2 border-t border-dashed border-[#e4e6ed] pt-3 text-[13px] leading-[1.5]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-[#20242d]">Dokumen asli</span>
        <StatusPill tone={isReturned ? 'green' : 'gray'}>{isReturned ? `Sudah Kembali, ${formatDay(original_returned_at)}` : 'Belum Kembali'}</StatusPill>
      </div>
      {!isReturned && <p className="text-[#6a7789]">DO tetap selesai walau kertas aslinya belum kembali.</p>}
      <FormErrorMessage message={mark.isError ? getApiErrorMessage(mark.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
      <button type="button" onClick={() => mark.mutate({ orderId, id, returned: !isReturned })} disabled={mark.isPending} className="h-10 self-start font-semibold text-[#4e5bd6] disabled:opacity-60">
        {isReturned ? 'Ternyata belum kembali' : 'Tandai Sudah Kembali'}
      </button>
    </div>
  )
}
