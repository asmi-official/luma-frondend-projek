import { MessageCircle } from 'lucide-react'
import type { PurchaseOrder } from '../../api/purchaseOrder'
import { whatsappUrl } from '../../lib/whatsapp'
import { describeGoods, goodsOf, restOf } from './purchaseOrderStatus'

/** Opens a chat that says what was refused and what is still missing; the team sends it itself */
export function ReportToSupplier({ order }: { order: PurchaseOrder }) {
  const rejected = order.receipts.flatMap((receipt) => goodsOf(receipt, order.items, 'rejected_quantity')).map((goods) => `${describeGoods([goods])} (${goods.reason})`)
  const missing = order.items.flatMap((item) => (restOf(item) > 0 ? [{ ...item, quantity: restOf(item) }] : []))
  const lines = [
    `Halo ${order.supplier_contact}, soal ${order.po_no}.`,
    ...(rejected.length > 0 ? [`Yang kami tolak: ${rejected.join(', ')}.`] : []),
    `Yang masih kami tunggu: ${describeGoods(missing)}. Kapan bisa dikirim?`,
  ]
  const url = whatsappUrl(order.supplier_phone, lines.join('\n'))
  if (!url) return null
  return (
    <a href={url} target="_blank" rel="noreferrer" className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#c8e9d4] text-sm font-semibold text-[#17734a] hover:bg-[#e7f4ec]">
      <MessageCircle size={18} />
      Kabari Supplier lewat WhatsApp
    </a>
  )
}
