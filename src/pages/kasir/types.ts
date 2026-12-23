import type { Product } from '../../api/product'

/** One product in the order being built at the cashier */
export type CartItem = {
  product: Product
  quantity: number
}

export const getUnitPrice = (product: Pick<Product, 'sell_price'>) => Number(product.sell_price) || 0

export type PaymentMethod = 'cash' | 'qris' | 'card'

/** Short labels for the method picker */
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  card: 'Kartu',
}

/** Full labels for the success modal and the receipt */
export const PAYMENT_METHOD_RECEIPT_LABELS: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  card: 'Kartu Debit/Kredit',
}

/** PPN charged on top of the order's subtotal */
export const TAX_RATE = 0.1

export function getOrderTotals(subtotal: number) {
  const tax = Math.round(subtotal * TAX_RATE)
  return { subtotal, tax, total: subtotal + tax }
}

/** A paid order, shown in the success modal and printed as the receipt */
export type KasirReceipt = {
  transactionNo: string
  method: PaymentMethod
  items: CartItem[]
  subtotal: number
  tax: number
  total: number
  paidAt: Date
}
