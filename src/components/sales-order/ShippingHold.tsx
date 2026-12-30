import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { allowShipping, type SalesOrder } from '../../api/salesOrder'
import { useAccess } from '../../hooks/useAccess'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import { useDeliveryAction } from '../delivery-order/useDeliveryAction'
import PanelButton from '../global/PanelButton'
import ReasonForm from '../global/ReasonForm'

type ShippingHoldProps = { order: SalesOrder; onUpdated: (order: SalesOrder) => void }

/** Another bill of this customer is overdue, so no goods leave before it is paid or the Owner allows it */
export function ShippingHold({ order, onUpdated }: ShippingHoldProps) {
  const { isOwner } = useAccess()
  const [isAllowing, setIsAllowing] = useState(false)
  const allow = useDeliveryAction(allowShipping, onUpdated)
  const { hold } = order
  if (!hold) return null

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#f1d8c5] bg-[#fff4e8] p-4 text-[13px] leading-[1.5] text-[#8a5a3c]">
      <div className="flex items-start gap-3">
        <CircleAlert size={18} className="mt-px shrink-0" />
        <div className="min-w-0 break-words">
          <p className="font-semibold">DO ditahan, {order.buyer_name} punya tagihan telat.</p>
          <p>
            {formatRupiahWithPrefix(hold.remaining)} dari {hold.so_no}, jatuh tempo {formatShortMonthDate(hold.due_date)}. Terbuka sendiri setelah lunas{isOwner ? '.' : ', atau setelah Owner mengizinkan.'}
          </p>
        </div>
      </div>
      {isOwner && (
        <div className="flex">
          <PanelButton isOutlined onClick={() => setIsAllowing(true)}>
            Izinkan Kirim
          </PanelButton>
        </div>
      )}
      {isAllowing && (
        <ReasonForm
          title="Tetap Kirim?"
          subtitle={`${order.so_no}, ${order.buyer_name}`}
          submitLabel="Ya, Izinkan"
          placeholder="Contoh: sudah janji bayar Jumat, pelanggan lama"
          hint="Tersimpan di pesanan ini. Tagihan yang telat tetap ditagih."
          onSend={(reason) => allow.mutateAsync({ id: order.id, reason })}
          onClose={() => setIsAllowing(false)}
        />
      )}
    </section>
  )
}
