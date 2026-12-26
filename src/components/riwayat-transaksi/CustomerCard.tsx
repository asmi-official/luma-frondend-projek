import { MessageCircle } from 'lucide-react'
import { invoiceMessage, orderNumber } from '../../lib/invoiceMessage'
import { customerOrderPath } from '../../lib/publicPaths'
import { whatsappUrl } from '../../lib/whatsapp'
import { TRANSACTION_STATUS_LABELS, type Transaction } from '../../pages/riwayat-transaksi/types'

type CustomerCardProps = { transaction: Transaction; customer: { name: string; phone: string } }

/** Who placed the order from the QR menu, with the invoice to send from the business's own WhatsApp */
export function CustomerCard({ transaction, customer }: CustomerCardProps) {
  const { id, number, branch, status, lines, total } = transaction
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
      <div className="flex flex-wrap gap-2">
        {chat && (
          <a
            href={chat}
            target="_blank"
            rel="noreferrer"
            className="flex h-9 items-center gap-1.5 rounded-lg bg-[#149042] px-3 font-semibold text-white hover:bg-[#107536]"
          >
            <MessageCircle size={14} />
            Kirim Invoice ke WhatsApp
          </a>
        )}
        <a
          href={customerOrderPath(id)}
          target="_blank"
          rel="noreferrer"
          className="flex h-9 items-center rounded-lg border border-[#4e5bd6] px-3 font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
        >
          Lihat Invoice
        </a>
      </div>
    </section>
  )
}
