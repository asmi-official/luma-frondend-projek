import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Check, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { confirmSalesOrder, SALES_ORDERS_QUERY_KEY, sendSalesOrder, type SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { whatsappUrl } from '../../lib/whatsapp'
import DrawerPanel from '../global/DrawerPanel'
import { FormErrorMessage } from '../global/FormDrawer'
import StatusPill from '../global/StatusPill'
import OrderItems from '../toko/OrderItems'
import { formatDay, ORDER_STATUS, readyDate } from '../toko/orderStatus'
import { RejectSalesOrder } from './RejectSalesOrder'

type SalesOrderDrawerProps = { order: SalesOrder; onClose: () => void; onUpdated: (order: SalesOrder) => void }

/** One Sales Order for the supplier, with the answer to the buyer while it still waits */
export function SalesOrderDrawer({ order, onClose, onUpdated }: SalesOrderDrawerProps) {
  const queryClient = useQueryClient()
  const [isRejecting, setIsRejecting] = useState(false)
  const confirm = useMutation({
    mutationFn: confirmSalesOrder,
    onSuccess: onUpdated,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY }),
  })
  const send = useMutation({
    mutationFn: sendSalesOrder,
    onSuccess: onUpdated,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY }),
  })
  const status = ORDER_STATUS[order.status]

  return (
    <>
      <DrawerPanel
        open
        onClose={onClose}
        title={order.so_no}
        description={`${order.company?.company_name ?? '-'}, ${formatDay(order.created_at)}`}
        headerExtra={<div className="pt-1"><StatusPill tone={status.tone}>{status.label}</StatusPill></div>}
        footer={
          order.status === 'paid' ? (
            <button type="button" onClick={() => send.mutate(order.id)} disabled={send.isPending} className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#4e5bd6] px-5 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:opacity-60">
              <Check size={18} />
              {send.isPending ? 'Menyimpan...' : 'Sudah Dikirim'}
            </button>
          ) : order.status === 'waiting' && (
            <>
              <button type="button" onClick={() => setIsRejecting(true)} disabled={confirm.isPending} className="h-10 rounded-xl border border-[#f2c7ce] bg-white px-5 text-sm font-semibold text-[#d1293d] hover:bg-[#fdedef]">
                Tolak
              </button>
              <button type="button" onClick={() => confirm.mutate(order.id)} disabled={confirm.isPending} className="h-10 rounded-xl bg-[#4e5bd6] px-5 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:opacity-60">
                {confirm.isPending ? 'Menyimpan...' : 'Terima Pesanan'}
              </button>
            </>
          )
        }
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          <FormErrorMessage message={confirm.isError ? getApiErrorMessage(confirm.error, 'Pesanan gagal diterima. Silakan coba lagi.') : null} />
          <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Pesanan gagal ditandai. Silakan coba lagi.') : null} />
          <OrderItems items={order.items} total={order.total} />
          <OrderFacts order={order} />
          <ChatBuyer order={order} />
        </div>
      </DrawerPanel>
      <RejectSalesOrder order={order} open={isRejecting} onClose={() => setIsRejecting(false)} onRejected={onUpdated} />
    </>
  )
}

function ChatBuyer({ order: { contact_name, contact_phone, so_no } }: { order: SalesOrder }) {
  const url = whatsappUrl(contact_phone, `Halo ${contact_name}, soal pesanan ${so_no}: `)
  if (!url) return null
  return (
    <a href={url} target="_blank" rel="noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#c8e9d4] text-sm font-semibold text-[#17734a] hover:bg-[#e7f4ec]">
      <MessageCircle size={18} />
      Chat WhatsApp Pembeli
    </a>
  )
}

function OrderFacts({ order }: { order: SalesOrder }) {
  const ready = readyDate(order)
  const facts = [
    ['Pembeli', order.buyer_name],
    ['Penerima', order.contact_name],
    ['WhatsApp', order.contact_phone],
    ['Alamat kirim', order.address],
    ['Nomor PO pembeli', order.customer_po_no ?? '-'],
    ['Catatan', order.note ?? '-'],
    ...(order.confirmed_at ? [['Diterima', formatDay(order.confirmed_at)]] : []),
    ...(order.paid_at ? [['Lunas', formatDay(order.paid_at)], ['Harus siap', ready ? formatDay(ready) : '-']] : []),
    ...(order.sent_at ? [['Dikirim', formatDay(order.sent_at)]] : []),
    ...(order.rejected_at ? [['Ditolak', formatDay(order.rejected_at)], ['Alasan', order.reject_reason ?? '-']] : []),
  ]
  return (
    <dl className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      {facts.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="shrink-0 text-[#6a7789]">{label}</dt>
          <dd className="min-w-0 text-right font-medium break-words text-[#20242d]">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
