import { PAYMENT_METHOD_LABELS, toPaymentMethod, type PaymentMethod, type VaBank } from '../kasir/types'
import type { ReceiptPrintData } from '../../utils/printReceipt'

/** pending = the QRIS, virtual account or e-wallet money has not arrived yet */
export type TransactionStatus = 'pending' | 'paid' | 'cancelled' | 'refunded'

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  paid: 'Lunas',
  pending: 'Menunggu',
  cancelled: 'Dibatalkan',
  refunded: 'Refund',
}

/** What Midtrans said about the payment */
export type MidtransProof = {
  provider: 'MIDTRANS'
  transaction_id: string | null
  reference_id: string | null
  transaction_status: string
  gross_amount: string | null
  /** The app the customer paid with, e.g. "gopay" */
  issuer: string | null
  acquirer: string | null
  /** Virtual account only; also known while it is still pending */
  bank?: VaBank
  va_number?: string
  /** Mandiri only */
  biller_code?: string
  /** WIB, "YYYY-MM-DD HH:mm:ss" */
  settlement_time: string | null
}

/** A bank transfer the supplier approved: the account it went to, and the customer's photo or PDF */
export type TransferProof = {
  provider: 'TRANSFER'
  bank: string
  account_no: string
  proof_url: string
  gross_amount: string | null
}

export type PaymentProof = MidtransProof | TransferProof

export type TransactionLine = { id: string; name: string; quantity: number; unitPrice: number; /** Its materials were used instead of a stock */ madeToOrder: boolean }

/** One sale */
export type Transaction = {
  id: string
  /** On the receipt, and the order id at Midtrans, e.g. TRX-20261224-9F2C41AB07DE */
  number: string
  /** ISO date-time it was paid, or made when it is not paid */
  date: string
  branch: string
  cashier: string
  /** Where the sale came from, e.g. "Kasir LUMA" */
  source: string
  method: PaymentMethod
  lines: TransactionLine[]
  /** After promos */
  subtotal: number
  /** Taken off by promos, already out of the subtotal */
  discount: number
  /** Percent at the time of the sale */
  taxRate: number
  tax: number
  total: number
  /** Tunai only; null when the cashier did not fill it in */
  cashReceived: number | null
  status: TransactionStatus
  /** Why it was cancelled or refunded, or what still needs attention on a paid sale */
  statusNote: string | null
  refund: { date: string; by: string; /** Whether the goods went back into the stock */ isRestocked: boolean } | null
  proof: PaymentProof | null
  /** The Sales Order this is the payment of; its goods never touch the product stock */
  salesOrderId: string | null
  /** The return that cancelled it; the sale is taken off on the day the money went back */
  returnOrderId: string | null
  /** Who ordered from the QR menu or a Sales Order; null for a sale at the cashier */
  customer: { name: string; phone: string } | null
  /** The PDF receipt Luma sends by itself; both null when the business has no WhatsApp linked */
  invoice: { sentAt: string | null; error: string | null }
  /** Paid through Midtrans Sandbox: no real money, and not counted as a sale */
  isTest: boolean
  /** When a QR menu order was brought to the customer */
  deliveredAt: string | null
}

/** Name of each method in the API (flex param PAYMENT_METHODS) */
export const METHOD_NAMES: Record<PaymentMethod, string> = { cash: 'TUNAI', qris: 'QRIS', va: 'VA', ewallet: 'E-WALLET', transfer: 'Transfer Bank' }

/** A sale as the API sends it; DECIMAL columns are strings */
export type ApiTransaction = {
  id: string
  transaction_no: string
  status: TransactionStatus
  status_note: string | null
  subtotal: string
  discount: string
  tax_rate: string
  tax: string
  total: string
  cash_received: string | null
  refunded_at: string | null
  refund_restocked: boolean | null
  refunder: { full_name: string } | null
  paid_at: string | null
  created_at: string
  payment_proof: PaymentProof | null
  is_test: boolean
  sales_order_id: string | null
  return_order_id: string | null
  customer_name: string | null
  customer_phone: string | null
  invoice_sent_at: string | null
  invoice_error: string | null
  delivered_at: string | null
  company_id: string
  source: { value_param: string; description: string | null } | null
  payment_method: { value_param: string } | null
  company: { company_name: string } | null
  cashier: { full_name: string } | null
  items: { id: string; product_name: string; quantity: number; normal_price: string; price: string; made_to_order: boolean }[]
}

export const toTransaction = (row: ApiTransaction): Transaction => ({
  id: row.id,
  number: row.transaction_no,
  date: row.paid_at ?? row.created_at,
  branch: row.company?.company_name ?? '-',
  // The API files these under the owner's account, who did not serve the customer
  cashier: row.customer_phone ? 'Dipesan pelanggan' : (row.cashier?.full_name ?? '-'),
  source: row.source?.description ?? row.source?.value_param ?? '-',
  method: toPaymentMethod(row.payment_method?.value_param) ?? 'cash',
  lines: row.items.map((item) => ({ id: item.id, name: item.product_name, quantity: item.quantity, unitPrice: Number(item.price), madeToOrder: item.made_to_order })),
  subtotal: Number(row.subtotal),
  discount: Number(row.discount),
  taxRate: Number(row.tax_rate),
  tax: Number(row.tax),
  total: Number(row.total),
  cashReceived: row.cash_received === null ? null : Number(row.cash_received),
  status: row.status,
  statusNote: row.status_note,
  refund: row.refunded_at ? { date: row.refunded_at, by: row.refunder?.full_name ?? '-', isRestocked: row.refund_restocked !== false } : null,
  proof: row.payment_proof,
  salesOrderId: row.sales_order_id,
  returnOrderId: row.return_order_id,
  customer: row.customer_phone ? { name: row.customer_name ?? '-', phone: row.customer_phone } : null,
  invoice: { sentAt: row.invoice_sent_at, error: row.invoice_error },
  isTest: row.is_test,
  deliveredAt: row.delivered_at,
})

/** "Americano ×2, Croissant ×1" */
export const summarizeLines = (lines: Pick<TransactionLine, 'name' | 'quantity'>[]) => lines.map((line) => `${line.name} ×${line.quantity}`).join(', ')

export const countItems = (lines: Pick<TransactionLine, 'quantity'>[]) => lines.reduce((sum, line) => sum + line.quantity, 0)

export function toReceiptPrintData(transaction: Transaction): ReceiptPrintData {
  return {
    transactionNo: transaction.number,
    paidAt: new Date(transaction.date),
    methodLabel: PAYMENT_METHOD_LABELS[transaction.method],
    lines: transaction.lines,
    subtotal: transaction.subtotal,
    taxRate: transaction.taxRate,
    tax: transaction.tax,
    total: transaction.total,
    cashReceived: transaction.cashReceived,
    meta: [transaction.branch, transaction.customer ? `Pelanggan: ${transaction.customer.name}` : `Kasir: ${transaction.cashier}`, ...(transaction.isTest ? ['TRANSAKSI TES'] : [])],
  }
}
