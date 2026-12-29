import type { PurchaseOrderLinePayload } from '../../api/purchaseOrder'
import type { TermsDraft } from '../payment-terms/terms'

/** One material of the order while it is written */
export type OrderLine = Omit<PurchaseOrderLinePayload, 'price'> & {
  unit: string
  /** Null until it is typed */
  price: number | null
}

/** Router state that opens a new order with these materials, e.g. what a production is short of */
export type NewPurchaseOrder = { lines: OrderLine[] }

export type PurchaseOrderFormValues = {
  company_id: string
  supplier_id: string
  needed_date: string
  lines: OrderLine[]
  note: string
  terms: TermsDraft
  /** Never filled in: only there to hold what is wrong with the terms */
  deposit_amount?: never
  tempo_days?: never
}

export const lineTotal = ({ quantity, price }: Pick<OrderLine, 'quantity' | 'price'>) => Math.round(quantity * (price ?? 0))

export const orderTotal = (lines: OrderLine[]) => lines.reduce((total, line) => total + lineTotal(line), 0)

/** Inventory takes names that differ only in capitals as one material */
export const hasMaterial = (lines: Pick<OrderLine, 'name'>[], name: string) => lines.some((line) => line.name.toLowerCase() === name.trim().toLowerCase())

/** What is wrong with the materials, or null. The API checks it again */
export function linesProblem(lines: OrderLine[]) {
  if (lines.length === 0) return 'Pilih minimal 1 barang'
  const missing = lines.find(({ quantity, price }) => quantity <= 0 || !price)
  if (!missing) return null
  return missing.quantity <= 0 ? `Isi jumlah ${missing.name}` : `Isi harga ${missing.name}`
}

export const toLinePayload = ({ unit: _unit, price, ...line }: OrderLine): PurchaseOrderLinePayload => ({ ...line, price: price ?? 0 })

/** Where a message of the API belongs in the form: every problem of a material is shown under the list */
export const toFormField = (field: string) => {
  if (field.startsWith('items')) return 'lines'
  return (['company_id', 'supplier_id', 'needed_date', 'note', 'deposit_amount', 'tempo_days'] as const).find((name) => name === field) ?? null
}
