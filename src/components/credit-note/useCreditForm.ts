import { useState } from 'react'
import type { CreditChoice, CreditInput, CreditNote, CreditType, ExcessUse } from '../../api/creditNote'
import { formatRupiahWithPrefix } from '../../utils/currency'

/** Right price per item of the order; null = this one was not too high */
type Prices = Record<string, number | null>

const startPrices = (order: CreditChoice, note: CreditNote | null): Prices =>
  Object.fromEntries(order.items.map(({ item_id }) => [item_id, note?.items.find((row) => row.sales_order_item_id === item_id)?.correct_price ?? null]))

export const cutOf = ({ quantity, price }: { quantity: number; price: number }, correct: number | null) => (correct === null || correct >= price ? 0 : Math.round(quantity * (price - correct)))

/** What the form asks, and what is sent. The server counts the amount again */
export function useCreditForm(order: CreditChoice, type: CreditType, note: CreditNote | null) {
  const [prices, setPrices] = useState(() => startPrices(order, note))
  const [typed, setTyped] = useState<number | null>(note && type !== 'price' ? note.amount : null)
  const [description, setDescription] = useState(note?.description ?? '')
  const [excessUse, setExcessUse] = useState<ExcessUse>(note?.excess_use ?? 'balance')
  // a note that is changed does not count against its own order
  const room = order.room + (note?.amount ?? 0)
  const amount = type === 'price' ? order.items.reduce((sum, item) => sum + cutOf(item, prices[item.item_id]), 0) : (typed ?? 0)
  const hasExcess = amount > order.remaining
  const tooHigh = order.items.filter((item) => prices[item.item_id] !== null && prices[item.item_id]! >= item.price).map(({ item_id }) => item_id)
  const problems = {
    amount: amount === 0 ? (type === 'price' ? 'Isi harga yang benar minimal untuk 1 barang' : 'Potongan wajib diisi') : amount > room ? `Potongan paling banyak ${formatRupiahWithPrefix(room)}, nilai SO ini` : null,
    description: description.trim() ? null : 'Penjelasan untuk customer wajib diisi',
  }
  const payload: CreditInput = {
    type,
    sales_order_id: order.id,
    description: description.trim(),
    ...(type === 'price' ? { items: order.items.filter((item) => cutOf(item, prices[item.item_id]) > 0).map((item) => ({ item_id: item.item_id, price: prices[item.item_id]! })) } : { amount }),
    ...(hasExcess && { excess_use: excessUse }),
  }
  return {
    prices,
    setPrice: (id: string, price: number | null) => setPrices((current) => ({ ...current, [id]: price })),
    typed,
    setTyped,
    description,
    setDescription,
    excessUse,
    setExcessUse,
    amount,
    room,
    hasExcess,
    tooHigh,
    problems,
    isReady: !problems.amount && !problems.description && tooHigh.length === 0,
    payload,
  }
}
