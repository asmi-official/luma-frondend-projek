import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { downloadInvoice, resendSalesInvoice, SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { salesInvoiceUrl } from '../../lib/publicPaths'
import { formatDateTime } from '../../utils/date'
import DocumentHolders from '../document/DocumentHolders'
import DownloadPdfButton from '../document/DownloadPdfButton'
import CopyButton from '../global/CopyButton'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import { isReceivedUnpaid } from '../toko/orderStatus'

type InvoiceDeliveryProps = { order: SalesOrder; onUpdated: (order: SalesOrder) => void }

function describeCustomer({ invoice_sent_at, invoice_error, contact_phone }: SalesOrder) {
  if (invoice_error) return `Gagal dikirim ke ${contact_phone}. Coba kirim ulang, atau salin link-nya.`
  if (invoice_sent_at) return `Terkirim ke WhatsApp ${contact_phone}, ${formatDateTime(invoice_sent_at)}`
  return 'Belum terkirim. Hubungkan WhatsApp usaha di Metode Pembayaran, atau salin link-nya.'
}

/** The invoice both parties hold, and the ways to get it to the customer */
export function InvoiceDelivery({ order, onUpdated }: InvoiceDeliveryProps) {
  const queryClient = useQueryClient()
  const resend = useMutation({
    mutationFn: resendSalesInvoice,
    onSuccess: onUpdated,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY }),
  })

  const isPaid = order.paid_at !== null
  // Everything was received, so from now on the invoice is a reminder
  const isReminder = isReceivedUnpaid(order)
  const isSent = order.invoice_sent_at !== null && !order.invoice_error

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
      <h3 className="text-sm font-semibold text-[#20242d]">{isPaid ? 'Dokumen resmi' : 'Invoice dan link bayar'}</h3>
      {order.transfer_reject_reason && <p className="text-[13px] leading-[1.5] text-[#b5650a]">Menunggu bukti transfer baru: {order.transfer_reject_reason}</p>}
      <DocumentHolders
        holders={[
          { name: 'Penjual', note: isPaid ? 'Invoice lunas tersimpan di sini' : 'Invoice belum dibayar tersimpan di sini', hasDocument: true },
          { name: 'Customer', note: describeCustomer(order), hasDocument: isSent },
        ]}
      />
      <DownloadPdfButton label="Unduh Invoice" onDownload={() => downloadInvoice(order)} />
      <FormErrorMessage message={resend.isError ? getApiErrorMessage(resend.error, 'Invoice gagal dikirim. Silakan coba lagi.') : null} />
      <div className="flex items-center gap-3">
        <PanelButton isOutlined icon={<Send size={18} />} onClick={() => resend.mutate(order.id)} disabled={resend.isPending}>
          {resend.isPending ? 'Mengirim...' : isReminder ? 'Ingatkan' : isSent ? 'Kirim Ulang' : 'Kirim Invoice'}
        </PanelButton>
        <CopyButton value={salesInvoiceUrl(order.id)} label={isPaid ? 'Link invoice' : 'Link bayar'} />
      </div>
    </section>
  )
}
