import { useQuery } from '@tanstack/react-query'
import type { Repayment } from '../../api/debitNote'
import { purchaseOrderDetailOptions } from '../../api/purchaseOrder'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu } from '../../lib/menuAccess'
import { formatRupiahWithPrefix } from '../../utils/currency'
import FactList from '../global/FactList'
import InfoNote from '../global/InfoNote'
import MoneySummary from '../global/MoneySummary'

/** What the bill of the purchase order becomes. Someone without that menu only sees what is taken off */
export function OffsetSummary({ payment }: { payment: Repayment }) {
  const { id, po_no } = payment.purchase_order!
  const { menus } = useAccess()
  const { data: order } = useQuery({ ...purchaseOrderDetailOptions(id), enabled: canOpenMenu(menus, 'Purchase Order') })
  return (
    <>
      {order ? (
        <MoneySummary rows={[[`Sisa hutang ${po_no}`, order.remaining], ['Dipotong', -payment.amount]]} total={['Sisa baru', order.remaining - payment.amount]} />
      ) : (
        <FactList facts={[['Dipotong dari', po_no], ['Jumlah', formatRupiahWithPrefix(payment.amount)]]} />
      )}
      <InfoNote title="Belum memotong apa pun">Hutangmu baru berkurang setelah kamu menekan Setuju.</InfoNote>
    </>
  )
}
