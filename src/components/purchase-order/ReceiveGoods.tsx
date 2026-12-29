import { receiveGoods, type PurchaseOrder } from '../../api/purchaseOrder'
import { formatQuantity } from '../../utils/quantity'
import { ArrivalForm } from './ArrivalForm'
import { restOf } from './purchaseOrderStatus'

export function ReceiveGoods({ order, onClose }: { order: PurchaseOrder; onClose: () => void }) {
  const goods = order.items.flatMap((item) => {
    const rest = restOf(item)
    const { id, name, unit, quantity, received } = item
    const note = `Dipesan ${formatQuantity(quantity)} ${unit}${received > 0 ? `, sudah datang ${formatQuantity(received)}` : ''}`
    return rest > 0 ? [{ id, name, unit, rest, note }] : []
  })
  return (
    <ArrivalForm
      title="Terima Barang"
      subtitle={`${order.po_no}, ${order.supplier_name}`}
      submitLabel="Simpan"
      goods={goods}
      isFlexible
      onSend={(arrival) => receiveGoods({ id: order.id, ...arrival })}
      onClose={onClose}
    />
  )
}
