import { formatRupiahWithPrefix } from '../utils/currency'
import { customerOrderPath } from './publicPaths'

/** Short number to call out at the counter; the full invoice number contains it, so it can be searched too */
export const orderNumber = (invoiceNo: string) => invoiceNo.slice(-4)

type InvoiceSummary = {
  id: string
  invoiceNo: string
  statusLabel: string
  lines: { name: string; quantity: number }[]
  total: number
}

/** The invoice as WhatsApp text, ending with the link that proves it */
export function invoiceMessage(greeting: string, { id, invoiceNo, statusLabel, lines, total }: InvoiceSummary) {
  return [
    greeting,
    '',
    `No. Pesanan: ${orderNumber(invoiceNo)}`,
    `Invoice: ${invoiceNo}`,
    ...lines.map((line) => `- ${line.name} x${line.quantity}`),
    `Total: ${formatRupiahWithPrefix(total)}`,
    `Status: ${statusLabel}`,
    '',
    `Bukti pesanan: ${window.location.origin}${customerOrderPath(id)}`,
  ].join('\n')
}
