import { formatTaxLabel } from '../pages/kasir/types'
import { formatRupiahWithPrefix } from './currency'

/** What a printed sales receipt shows; built from a fresh payment or from the transaction history */
export type ReceiptPrintData = {
  transactionNo: string
  paidAt: Date
  /** e.g. "Tunai", "QRIS" */
  methodLabel: string
  lines: { name: string; quantity: number; unitPrice: number }[]
  subtotal: number
  /** Percent */
  taxRate: number
  tax: number
  total: number
  cashReceived: number | null
  /** Extra lines under the date, e.g. the branch and cashier */
  meta?: string[]
}

const RECEIPT_STYLE = `
  body { font-family: 'Courier New', monospace; font-size: 12px; width: 280px; margin: 16px auto; color: #000; }
  h1 { font-size: 16px; text-align: center; margin: 0 0 4px; }
  p { margin: 0; }
  .center { text-align: center; }
  .row { display: flex; justify-content: space-between; gap: 8px; }
  .muted { color: #555; }
  hr { border: 0; border-top: 1px dashed #000; margin: 8px 0; }
  .total { font-weight: bold; font-size: 14px; }
`

/** Opens a small receipt in a new window and shows the browser's print dialog */
export function printReceipt(receipt: ReceiptPrintData) {
  const win = window.open('', '_blank', 'width=360,height=600')
  if (!win) return
  const doc = win.document

  // Built with DOM nodes (not an HTML string) so product names are never parsed as HTML
  const el = (tag: string, text = '', className = '') => {
    const node = doc.createElement(tag)
    node.textContent = text
    if (className) node.className = className
    return node
  }
  const row = (left: string, right: string, className = '') => {
    const node = el('div', '', `row ${className}`)
    node.append(el('span', left), el('span', right))
    return node
  }

  doc.title = `Struk ${receipt.transactionNo}`
  doc.head.append(el('style', RECEIPT_STYLE))

  const body = doc.body
  body.append(
    el('h1', 'Struk Pembayaran'),
    el('p', receipt.transactionNo, 'center'),
    el('p', receipt.paidAt.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }), 'center muted'),
    ...(receipt.meta ?? []).map((line) => el('p', line, 'center muted')),
    el('hr'),
  )
  for (const line of receipt.lines) {
    body.append(
      el('p', line.name),
      row(`  ${line.quantity} x ${formatRupiahWithPrefix(line.unitPrice)}`, formatRupiahWithPrefix(line.unitPrice * line.quantity), 'muted'),
    )
  }
  body.append(
    el('hr'),
    row('Subtotal', formatRupiahWithPrefix(receipt.subtotal)),
    ...(receipt.taxRate > 0 ? [row(formatTaxLabel(receipt.taxRate), formatRupiahWithPrefix(receipt.tax))] : []),
    row('Total', formatRupiahWithPrefix(receipt.total), 'total'),
    row('Metode', receipt.methodLabel),
    ...(receipt.cashReceived === null
      ? []
      : [
          row('Uang diterima', formatRupiahWithPrefix(receipt.cashReceived)),
          row('Kembalian', formatRupiahWithPrefix(receipt.cashReceived - receipt.total)),
        ]),
    el('hr'),
    el('p', 'Terima kasih', 'center'),
  )

  win.focus()
  win.print()
}
