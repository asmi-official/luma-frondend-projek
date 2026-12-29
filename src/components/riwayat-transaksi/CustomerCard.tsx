import { CircleAlert, CircleCheck, MessageCircle, ReceiptText } from 'lucide-react'
import { invoiceMessage, orderNumber } from '../../lib/invoiceMessage'
import { customerOrderPath, salesInvoicePath } from '../../lib/publicPaths'
import { whatsappUrl } from '../../lib/whatsapp'
import { TRANSACTION_STATUS_LABELS, type Transaction } from '../../pages/riwayat-transaksi/types'

// Equal shares of one row, so the pair stays side by side on a 360px phone
const ACTION_CLASS =
  'flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 font-semibold whitespace-nowrap'

type CustomerCardProps = { transaction: Transaction; customer: { name: string; phone: string } }

/** Who placed the order from the QR menu or a Sales Order, and whether the receipt reached them */
export function CustomerCard({ transaction, customer }: CustomerCardProps) {
  const { id, number, branch, status, lines, total, invoice, salesOrderId } = transaction
  const chat = whatsappUrl(
    customer.phone,
    invoiceMessage(`Halo ${customer.name}, terima kasih sudah memesan di ${branch}.`, {
      id, invoiceNo: number, statusLabel: TRANSACTION_STATUS_LABELS[status], lines, total,
    }),
  )

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-xs leading-[1.4]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-[10px] text-[#6a7789]">Pelanggan</p>
          <p className="text-sm font-semibold break-words text-[#20242d]">{customer.name}</p>
          <p className="text-[#6a7789]">{customer.phone}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          <p className="text-[10px] text-[#6a7789]">No. Pesanan</p>
          <p className="text-lg font-bold text-[#4e5bd6]">{orderNumber(number)}</p>
        </div>
      </div>
      {invoice.sentAt ? (
        <p className="flex items-center gap-1.5 font-medium text-[#149042]">
          <CircleCheck size={14} className="shrink-0" />
          Struk PDF terkirim otomatis ke WhatsApp
        </p>
      ) : (
        invoice.error && (
          <p className="flex items-start gap-1.5 text-[#a72131]">
            <CircleAlert size={14} className="mt-px shrink-0" />
            Struk otomatis gagal terkirim: {invoice.error}
          </p>
        )
      )}
      <div className="flex gap-2">
        <a
          href={salesOrderId ? salesInvoicePath(salesOrderId) : customerOrderPath(id)}
          target="_blank"
          rel="noreferrer"
          className={`${ACTION_CLASS} border border-[#4e5bd6] text-[#4e5bd6] hover:bg-[#f7f8fc]`}
        >
          <ReceiptText size={14} />
          Lihat Invoice
        </a>
        {/* Receipts go out on their own, so sending by hand is only the way out when that failed */}
        {invoice.error && chat && (
          <a
            href={chat}
            target="_blank"
            rel="noreferrer"
            aria-label="Kirim invoice ke WhatsApp pelanggan"
            className={`${ACTION_CLASS} bg-[#149042] text-white hover:bg-[#107536]`}
          >
            <MessageCircle size={14} />
            Kirim ke WA
          </a>
        )}
      </div>
    </section>
  )
}
