import { useMutation, useQueryClient } from '@tanstack/react-query'
import { resendSalesInvoice, SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { salesInvoiceUrl } from '../../lib/publicPaths'
import CopyButton from '../global/CopyButton'
import { FormErrorMessage } from '../global/FormDrawer'
import { formatDay } from '../toko/orderStatus'

type InvoiceDeliveryProps = { order: SalesOrder; onUpdated: (order: SalesOrder) => void }

function describe({ status, invoice_sent_at, invoice_error, contact_phone }: SalesOrder) {
  const link = status === 'paid' ? 'link invoicenya' : 'link bayarnya'
  if (invoice_error) return `Invoice gagal dikirim ke ${contact_phone}. Coba kirim ulang, atau salin ${link}.`
  if (invoice_sent_at) return `Terkirim ke WhatsApp ${contact_phone}, ${formatDay(invoice_sent_at)}.`
  return `Invoice belum terkirim. Hubungkan WhatsApp usaha di Metode Pembayaran, atau salin ${link}.`
}

/** Whether the customer has the bill, and two ways to get it there */
export function InvoiceDelivery({ order, onUpdated }: InvoiceDeliveryProps) {
  const queryClient = useQueryClient()
  const resend = useMutation({
    mutationFn: resendSalesInvoice,
    onSuccess: onUpdated,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY }),
  })

  const isPaid = order.status === 'paid'

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
      <div className="leading-[1.5]">
        <h3 className="text-sm font-semibold text-[#20242d]">{isPaid ? 'Invoice lunas' : 'Invoice dan link bayar'}</h3>
        <p className="text-[13px] text-[#6a7789]">{describe(order)}</p>
        {order.transfer_reject_reason && <p className="text-[13px] text-[#b5650a]">Menunggu bukti transfer baru: {order.transfer_reject_reason}</p>}
      </div>
      <FormErrorMessage message={resend.isError ? getApiErrorMessage(resend.error, 'Invoice gagal dikirim. Silakan coba lagi.') : null} />
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => resend.mutate(order.id)} disabled={resend.isPending} className="h-10 flex-1 rounded-xl border border-[#4e5bd6] bg-white px-3 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:opacity-60">
          {resend.isPending ? 'Mengirim...' : order.invoice_sent_at ? 'Kirim Ulang' : 'Kirim Invoice'}
        </button>
        <CopyButton value={salesInvoiceUrl(order.id)} label={isPaid ? 'Link invoice' : 'Link bayar'} />
      </div>
    </section>
  )
}
