import type { Material, PurchaseOrderLinePayload } from '../../api/purchaseOrder'
import { packProblem, type PackDraft } from '../global/PackFields'
import type { TermsDraft } from '../payment-terms/terms'

/** One material of the order while it is written */
export type OrderLine = Omit<PurchaseOrderLinePayload, 'price' | 'pack_unit' | 'pack_size'> & {
  unit: string
  /** Null until it is typed */
  price: number | null
  /** The karton it can be bought in; a new one still needs its name and contents */
  pack?: (PackDraft & { isNew?: boolean }) | null
  /** Bought per karton, so the quantity and the price are per karton too */
  is_packed?: boolean
}

/** Router state that opens a new order with these materials, e.g. what a production is short of */
export type NewPurchaseOrder = { lines: OrderLine[] }

export type PurchaseOrderFormValues = {
  company_id: string
  supplier_id: string
  needed_date: string
  lines: OrderLine[]
  /** Free goods of the supplier; their price stays empty */
  bonuses: OrderLine[]
  /** What the supplier takes off the whole order */
  discount: number | null
  note: string
  terms: TermsDraft
  /** Never filled in: only there to hold what is wrong with the terms */
  deposit_amount?: never
  tempo_days?: never
}

/** What was bought before starts in the unit it was last bought in, at its last price */
export function fromMaterial({ name, unit, last_price, pack_unit, pack_size }: Material): OrderLine {
  const pack = pack_unit && pack_size ? { unit: pack_unit, size: pack_size } : null
  return { name, unit, quantity: 0, price: last_price === null ? null : Math.round(last_price * (pack?.size ?? 1)), pack, is_packed: pack !== null }
}

export const boughtUnit = ({ unit, pack, is_packed }: Pick<OrderLine, 'unit' | 'pack' | 'is_packed'>) => (is_packed && pack ? pack.unit : unit)

/** How much of it goes into stock */
export const stockAmount = ({ quantity, pack, is_packed }: Pick<OrderLine, 'quantity' | 'pack' | 'is_packed'>) => (is_packed && pack ? Math.round(quantity * pack.size * 100) / 100 : quantity)

/** What was typed goes along to the other unit, as far as the contents are known */
export function buyPacked(line: OrderLine): OrderLine {
  const size = line.pack?.size || null
  return { ...line, is_packed: true, quantity: size ? Math.ceil(line.quantity / size) : 0, price: size && line.price ? Math.round(line.price * size) : null }
}

export function buyLoose(line: OrderLine): OrderLine {
  const size = line.pack?.size || null
  return { ...line, is_packed: false, quantity: size ? stockAmount(line) : 0, price: size && line.price ? Math.round(line.price / size) : null }
}

export const lineTotal = ({ quantity, price }: Pick<OrderLine, 'quantity' | 'price'>) => Math.round(quantity * (price ?? 0))

export const orderTotal = (lines: OrderLine[]) => lines.reduce((total, line) => total + lineTotal(line), 0)

/** Inventory takes names that differ only in capitals as one material */
export const hasMaterial = (lines: Pick<OrderLine, 'name'>[], name: string) => lines.some((line) => line.name.toLowerCase() === name.trim().toLowerCase())

/** What is wrong with the materials, or null. The API checks it again */
export function linesProblem(lines: OrderLine[]) {
  if (lines.length === 0) return 'Pilih minimal 1 barang'
  const unpacked = lines.find(({ unit, pack, is_packed }) => is_packed && pack && packProblem(pack, unit))
  if (unpacked) return `${unpacked.name}: ${packProblem(unpacked.pack!, unpacked.unit)}`
  const missing = lines.find(({ quantity, price }) => quantity <= 0 || !price)
  if (!missing) return null
  return missing.quantity <= 0 ? `Isi jumlah ${missing.name}` : `Isi harga ${missing.name}`
}

/** Free goods mostly come loose, also when the same material is bought per karton. A karton that was just described stays */
export const toBonusLine = (line: OrderLine): OrderLine => ({ ...(line.pack && !line.unit_id ? buyLoose(line) : line), quantity: 0, price: null, is_bonus: true })

/** What is wrong with the free goods, or null */
export function bonusProblem(bonuses: OrderLine[]) {
  const missing = bonuses.find(({ quantity }) => quantity <= 0)
  return missing ? `Isi jumlah bonus ${missing.name}` : null
}

export const toLinePayload = ({ unit: _unit, price, pack, is_packed, ...line }: OrderLine): PurchaseOrderLinePayload => ({
  ...line,
  ...(line.is_bonus ? {} : { price: price ?? 0 }),
  ...(is_packed && pack && { pack_unit: pack.unit, pack_size: pack.size }),
})

/** Where a message of the API belongs in the form: every problem of a material is shown under its list. The free goods are sent after the bought ones */
export const toFormField = (field: string, boughtCount = Infinity) => {
  if (field === 'discount_amount') return 'discount'
  if (field.startsWith('items')) return Number(/^items\[(\d+)\]/.exec(field)?.[1] ?? 0) < boughtCount ? 'lines' : 'bonuses'
  return (['company_id', 'supplier_id', 'needed_date', 'note', 'deposit_amount', 'tempo_days'] as const).find((name) => name === field) ?? null
}
