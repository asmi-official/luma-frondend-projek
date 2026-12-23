import { getUnitPrice, PAYMENT_METHOD_LABELS, type KasirReceipt } from '../../pages/kasir/types'
import { formatRupiahWithPrefix } from '../../utils/currency'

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
export function printKasirReceipt(receipt: KasirReceipt) {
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
    el('hr'),
  )
  for (const { product, quantity } of receipt.items) {
    const unitPrice = getUnitPrice(product)
    body.append(
      el('p', product.name),
      row(`  ${quantity} x ${formatRupiahWithPrefix(unitPrice)}`, formatRupiahWithPrefix(unitPrice * quantity), 'muted'),
    )
  }
  body.append(
    el('hr'),
    row('Subtotal', formatRupiahWithPrefix(receipt.subtotal)),
    row('PPN 10%', formatRupiahWithPrefix(receipt.tax)),
    row('Total', formatRupiahWithPrefix(receipt.total), 'total'),
    row('Metode', PAYMENT_METHOD_LABELS[receipt.method]),
    el('hr'),
    el('p', 'Terima kasih', 'center'),
  )

  win.focus()
  win.print()
}
