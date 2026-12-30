import type { SalesOrder } from '../../api/salesOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'
import { describeHold, describeOrderPromo } from '../trade-promo/promoText'
import FactList from '../global/FactList'
import { describeTerms } from '../payment-terms/terms'
import { formatDay, readyDate } from '../toko/orderStatus'

const SIDES = { customer: 'Customer', seller: 'Kami' }

export function OrderFacts({ order }: { order: SalesOrder }) {
  const ready = readyDate(order)
  const facts: [string, string | null | false][] = [
    ['Pembeli', order.buyer_name],
    ['Penerima', order.contact_name],
    ['WhatsApp', order.contact_phone],
    ['Alamat kirim', order.address ?? '-'],
    ['Nomor PO pembeli', order.customer_po_no ?? '-'],
    ['Catatan', order.note ?? '-'],
    ['Diterima', order.confirmed_at && formatDay(order.confirmed_at)],
    ['Cara bayar', order.confirmed_at && describeTerms(order)],
    ['Disetujui customer', order.approved_at && `${order.approved_by}, ${formatDateTime(order.approved_at)}`],
    ['Lunas', order.paid_at && formatDay(order.paid_at)],
    ['Promo', order.promo && describeOrderPromo(order.promo)],
    ['Jatah promo', order.promo?.hold ? describeHold(order.promo.hold) : null],
    ['Harus siap', order.started_at && (ready ? formatDay(ready) : '-')],
    ['Selesai dikirim', order.sent_at && formatDay(order.sent_at)],
    ['Diizinkan kirim', order.ship_override_at && `${order.ship_override_by}: ${order.ship_override_reason}`],
    ['Tidak bisa ditagih', order.written_off_at && `${order.written_off_by}, ${formatDay(order.written_off_at)}: ${order.written_off_reason}`],
    ['Dibatalkan', order.cancelled_at && formatDay(order.cancelled_at)],
    ['Dibatalkan oleh', order.cancelled_side && SIDES[order.cancelled_side]],
    ['Ditolak', order.rejected_at && formatDay(order.rejected_at)],
    ['Alasan', (order.cancelled_at || order.rejected_at) && (order.reject_reason ?? '-')],
    ['DP hangus', order.deposit_forfeited && formatRupiahWithPrefix(Number(order.deposit_forfeited))],
  ]
  return <FactList facts={facts.flatMap(([label, value]): [string, string][] => (value ? [[label, value]] : []))} />
}
