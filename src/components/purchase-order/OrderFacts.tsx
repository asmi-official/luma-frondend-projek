import type { PurchaseOrder } from '../../api/purchaseOrder'
import FactList from '../global/FactList'
import { describeTerms } from '../payment-terms/terms'
import { formatDay } from '../toko/orderStatus'

export function OrderFacts({ order }: { order: PurchaseOrder }) {
  return (
    <FactList
      facts={[
        ['Supplier', order.supplier_name],
        ['Penanggung jawab', order.supplier_contact],
        ['WhatsApp', order.supplier_phone],
        ['Dikirim ke', order.delivery_address],
        ['Dibutuhkan', formatDay(order.needed_date)],
        ['Cara bayar', describeTerms(order)],
        ...(order.note ? [['Catatan', order.note] as [string, string]] : []),
      ]}
    />
  )
}
