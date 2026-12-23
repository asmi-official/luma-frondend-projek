import { PAYMENT_METHOD_RECEIPT_LABELS, type PaymentMethod } from '../kasir/types'
import type { Sale } from '../../api/sale'
import type { ReceiptPrintData } from '../../utils/printReceipt'

export type TransactionStatus = 'paid' | 'void' | 'refunded'

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  paid: 'Lunas',
  void: 'Dibatalkan',
  refunded: 'Refund',
}

export type TransactionLine = { name: string; quantity: number; unitPrice: number }

/** One sale made at the cashier */
export type Transaction = {
  /** e.g. TRX/2026/N2TW/0000001 */
  id: string
  /** ISO date-time */
  paidAt: string
  branch: string
  cashier: string
  method: PaymentMethod
  lines: TransactionLine[]
  subtotal: number
  tax: number
  total: number
  status: TransactionStatus
  /** Why it was cancelled or refunded */
  statusNote?: string
}

/** A sale from the API as the history shows it */
export const toTransaction = (sale: Sale): Transaction => ({
  id: sale.sale_number,
  paidAt: sale.created_at,
  branch: sale.company?.company_name ?? '-',
  cashier: sale.cashier_name,
  method: sale.payment_method,
  lines: sale.items.map((item) => ({ name: item.product_name, quantity: item.quantity, unitPrice: Number(item.unit_price) })),
  subtotal: Number(sale.subtotal),
  tax: Number(sale.tax),
  total: Number(sale.total),
  status: sale.status,
})

/** "Americano ×2, Croissant ×1" */
export const summarizeLines = (lines: TransactionLine[]) => lines.map((line) => `${line.name} ×${line.quantity}`).join(', ')

export const countItems = (lines: TransactionLine[]) => lines.reduce((sum, line) => sum + line.quantity, 0)

/** The receipt to print again from the history */
export function toReceiptPrintData(transaction: Transaction): ReceiptPrintData {
  return {
    transactionNo: transaction.id,
    paidAt: new Date(transaction.paidAt),
    methodLabel: PAYMENT_METHOD_RECEIPT_LABELS[transaction.method],
    lines: transaction.lines,
    subtotal: transaction.subtotal,
    tax: transaction.tax,
    total: transaction.total,
    meta: [transaction.branch, `Kasir: ${transaction.cashier}`],
  }
}
