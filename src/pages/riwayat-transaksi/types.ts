import { PAYMENT_METHOD_RECEIPT_LABELS, type PaymentMethod } from '../kasir/types'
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
  /** e.g. TRX-20261223-0042 */
  id: string
  /** ISO date-time */
  paidAt: string
  /** Company id from /cabangs */
  branchId: string | null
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
