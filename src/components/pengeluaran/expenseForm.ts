import type { Path } from 'react-hook-form'
import type { PurchasePayload, Purchase, PurchaseStatus } from '../../api/purchase'
import { attachmentFromUrl, type ExpenseAttachment } from '../../pages/pengeluaran/types'

type ItemValues = {
  name: string
  /** Kept as text so the field can be empty while typing */
  quantity: string
  unit: string
  price: number
}

export type ExpenseFormValues = {
  date: string
  branch: string
  supplier: string
  notes: string
  items: ItemValues[]
  invoice: ExpenseAttachment | null
  status: PurchaseStatus
}

export const emptyItem: ItemValues = { name: '', quantity: '', unit: 'pcs', price: 0 }

const ITEM_FIELD_BY_API_FIELD: Record<string, string> = {
  item_name: 'name',
  quantity: 'quantity',
  unit: 'unit',
  unit_price: 'price',
}

/** Backend validation field -> form field, e.g. items[0].unit_price -> items.0.price */
export function toFormField(field: string): Path<ExpenseFormValues> | null {
  const direct: Record<string, Path<ExpenseFormValues>> = {
    purchase_date: 'date',
    company_id: 'branch',
    supplier_name: 'supplier',
    note: 'notes',
  }
  if (direct[field]) return direct[field]
  const match = field.match(/^items\[(\d+)\]\.(item_name|quantity|unit|unit_price)$/)
  if (!match) return null
  return `items.${Number(match[1])}.${ITEM_FIELD_BY_API_FIELD[match[2]]}` as Path<ExpenseFormValues>
}

/** A new expense starts from today with one empty item */
export const newExpenseValues = (): ExpenseFormValues => ({
  date: new Date().toLocaleDateString('en-CA'),
  branch: '',
  supplier: '',
  notes: '',
  items: [{ ...emptyItem }],
  invoice: null,
  status: 'Draft',
})

export const savedExpenseValues = (purchase: Purchase): ExpenseFormValues => ({
  date: purchase.purchase_date,
  branch: purchase.company_id,
  supplier: purchase.supplier_name ?? '',
  notes: purchase.note ?? '',
  items: (purchase.items ?? []).map((item) => ({
    name: item.item_name,
    quantity: String(Number(item.quantity)),
    unit: item.unit,
    price: Number(item.unit_price),
  })),
  invoice: attachmentFromUrl(purchase.attachment_url),
  status: purchase.status,
})

export const toPurchasePayload = (values: ExpenseFormValues): PurchasePayload => ({
  purchase_date: values.date,
  company_id: values.branch,
  supplier_name: values.supplier.trim() || null,
  note: values.notes.trim() || null,
  items: values.items.map((item) => ({
    item_name: item.name.trim(),
    quantity: Number(item.quantity),
    unit: item.unit,
    unit_price: item.price,
  })),
  // Only a newly picked file is uploaded; a stored invoice stays as it is
  attachment: values.invoice?.file ?? null,
  status: values.status,
})
