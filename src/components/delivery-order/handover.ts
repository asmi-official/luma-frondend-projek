import type { DeliveryOrder } from '../../api/deliveryOrder'
import { formatPacked, lineName, type Pack } from '../../utils/pack'
import type { DeliverySource } from './deliveryProgress'

/** One product of a delivery; without a stock of its own nothing can be put back */
export type SentLine = Pack & { id: string; name: string; unit: string; sent: number; hasStock: boolean }

/** What became of one product: at the customer, or back in good condition. The rest is lost or broken */
export type Outcome = { received: number; returned: number }
export type Outcomes = Record<string, Outcome>

export const sentLines = (delivery: Pick<DeliveryOrder, 'items'>, { items }: Pick<DeliverySource, 'items'>): SentLine[] =>
  items.flatMap((item) => {
    const sent = delivery.items.find(({ sales_order_item_id }) => sales_order_item_id === item.id)
    const { id, unit, pack_unit, pack_size } = item
    return sent ? [{ id, name: lineName(item, items), unit, pack_unit, pack_size, sent: sent.quantity, hasStock: sent.stock_before !== null }] : []
  })

/** The answer that is right most of the time */
export const everythingReceived = (lines: SentLine[]): Outcomes => Object.fromEntries(lines.map(({ id, sent }) => [id, { received: sent, returned: 0 }]))
export const everythingReturned = (lines: SentLine[]): Outcomes => Object.fromEntries(lines.map(({ id, sent }) => [id, { received: 0, returned: sent }]))

export const lostOf = ({ sent }: Pick<SentLine, 'sent'>, { received, returned }: Outcome) => sent - received - returned

/** More received leaves less that can have come back */
export const withReceived = ({ sent }: Pick<SentLine, 'sent'>, { returned }: Outcome, received: number): Outcome => ({ received, returned: Math.min(returned, sent - received) })

/** Why these amounts cannot be saved yet, or null */
export function receiptProblem(lines: SentLine[], outcomes: Outcomes) {
  if (lines.every(({ id }) => outcomes[id].received === 0)) return 'Kalau tidak ada barang yang diterima, batalkan DO ini'
  return lines.every(({ id, sent }) => outcomes[id].received === sent) ? 'Kurangi jumlah yang diterima, atau pilih Ya, semua' : null
}

/** "10 botol Parfum Rose, 5 botol Parfum Oud", without the products that have none */
export const describeAmounts = (lines: Pick<SentLine, 'id' | 'name' | 'unit' | keyof Pack>[], amountOf: (id: string) => number) =>
  lines.flatMap(({ id, name, ...line }) => (amountOf(id) > 0 ? [`${formatPacked({ ...line, quantity: amountOf(id) })} ${name}`] : [])).join(', ')
