import { receiveGoods, type PurchaseOrder } from '../../api/purchaseOrder'
import { describePacked, formatPacked } from '../../utils/pack'
import { ArrivalForm } from './ArrivalForm'
import { goodsName, restOf } from './purchaseOrderStatus'

export function ReceiveGoods({ order, onClose }: { order: PurchaseOrder; onClose: () => void }) {
  const goods = order.items.flatMap((item) => {
    const rest = restOf(item)
    const { id, unit, pack_unit, pack_size, received } = item
    const note = `${item.is_bonus ? 'Dijanjikan' : 'Dipesan'} ${describePacked(item)}${received > 0 ? `, sudah datang ${formatPacked({ ...item, quantity: received })}` : ''}`
    return rest > 0 ? [{ id, name: goodsName(item), unit, pack_unit, pack_size, rest, note }] : []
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
