import { formatMoney } from './currency'
import { formatQuantity } from './quantity'

/** The big unit of something, e.g. a karton of 24. Both are empty when only its small unit is used */
export type Pack = { pack_unit?: string | null; pack_size?: number | null }

/** An amount in the small unit, which is how every amount is stored */
export type PackedAmount = { quantity: number; unit: string } & Pack

/** What Indonesian shops call it. A name that is not listed but saved before stays selectable */
export const PACK_UNITS = ['karton', 'dus', 'box', 'pak', 'lusin', 'karung', 'sak', 'bal', 'krat', 'ikat', 'rol', 'jeriken', 'drum', 'peti', 'palet']

/** Amounts have at most 6 decimals, which are not exact in a computer */
const round = (value: number) => Math.round(value * 1e6) / 1e6

export function splitPacks(quantity: number, size: number) {
  const packs = Math.floor(round(quantity / size))
  return { packs, loose: round(quantity - packs * size) }
}

/** "10 karton + 6 botol"; without a big unit just "246 botol" */
export function formatPacked({ quantity, unit, pack_unit, pack_size }: PackedAmount) {
  if (!pack_unit || !pack_size) return `${formatQuantity(quantity)} ${unit}`
  const { packs, loose } = splitPacks(quantity, pack_size)
  return [packs > 0 && `${formatQuantity(packs)} ${pack_unit}`, (loose > 0 || packs === 0) && `${formatQuantity(loose)} ${unit}`].filter(Boolean).join(' + ')
}

const isWhole = ({ quantity, pack_unit, pack_size }: PackedAmount) => Boolean(pack_unit && pack_size) && quantity > 0 && splitPacks(quantity, pack_size!).loose === 0

/** "10 karton, isi 24 botol". An opened one already names both units */
export const describePacked = (amount: PackedAmount) => `${formatPacked(amount)}${isWhole(amount) ? `, isi ${formatQuantity(amount.pack_size!)} ${amount.unit}` : ''}`

/** "1 karton = 24 botol" */
export const describePack = ({ unit, pack_unit, pack_size }: Omit<PackedAmount, 'quantity'>) => (pack_unit && pack_size ? `1 ${pack_unit} = ${formatQuantity(pack_size)} ${unit}` : null)

type Priced = PackedAmount & { price: number }

/** The price in the unit it was bought in: per karton while there is a whole one, else per botol */
export const boughtPrice = ({ quantity, price, pack_size }: Priced) => (pack_size && quantity >= pack_size ? Math.round(price * pack_size) : price)

/** "10 karton, isi 24 botol x Rp 576.000", or per botol when a karton is not whole */
export const describePriced = (line: Priced) => (isWhole(line) ? `${describePacked(line)} x ${formatMoney(boughtPrice(line))}` : `${formatPacked(line)} x ${formatMoney(line.price)}${line.pack_unit ? ` per ${line.unit}` : ''}`)

/** A price divided by the contents of a karton, or with a promo taken off, can leave a fraction of a rupiah */
export const pricedTotal = ({ quantity, price }: Pick<Priced, 'quantity' | 'price'>) => Math.round(quantity * price)

type NamedLine = Pack & { product_name: string }

/** A product ordered by the karton and loose is two lines; the loose one says so, to tell them apart */
export const lineName = (line: NamedLine, lines: NamedLine[]) =>
  !line.pack_unit && lines.some(({ product_name, pack_unit }) => pack_unit && product_name === line.product_name) ? `${line.product_name}, lepas` : line.product_name

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
