import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { whatsappUrl } from '../../lib/whatsapp'
import { CreateDelivery } from '../delivery-order/CreateDelivery'
import { DeliverySection } from '../delivery-order/DeliverySection'
import DrawerPanel from '../global/DrawerPanel'
import { FormErrorMessage } from '../global/FormDrawer'
import StatusPill from '../global/StatusPill'
import OrderItems from '../toko/OrderItems'
import { formatDay, isTransferToCheck, orderStatusOf, readyDate } from '../toko/orderStatus'
import { InvoiceDelivery } from './InvoiceDelivery'
import { OrderReturns } from './OrderReturns'
import { ReasonDialog, type RefusalKind } from './ReasonDialog'
import { SalesOrderActions, type OrderAction } from './SalesOrderActions'
import { TransferProof } from './TransferProof'

type SalesOrderDrawerProps = { order: SalesOrder; onClose: () => void; onUpdated: (order: SalesOrder) => void }

/** One Sales Order for the supplier, with the one step it waits for at the bottom */
export function SalesOrderDrawer({ order, onClose, onUpdated }: SalesOrderDrawerProps) {
  const queryClient = useQueryClient()
  const [refusal, setRefusal] = useState<RefusalKind | null>(null)
  const [isDelivering, setIsDelivering] = useState(false)
  const act = useMutation({
    mutationFn: (action: OrderAction) => action(order.id),
    onSuccess: onUpdated,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY }),
  })
  const status = orderStatusOf(order)

  return (
    <>
      <DrawerPanel
        open
        onClose={onClose}
        title={order.so_no}
        description={`${order.company?.company_name ?? '-'}, ${formatDay(order.created_at)}`}
        headerExtra={<div className="pt-1"><StatusPill tone={status.tone}>{status.label}</StatusPill></div>}
        footer={<SalesOrderActions order={order} isPending={act.isPending} onAct={act.mutate} onRefuse={setRefusal} onDeliver={() => setIsDelivering(true)} />}
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          <FormErrorMessage message={act.isError ? getApiErrorMessage(act.error, 'Pesanan gagal disimpan. Silakan coba lagi.') : null} />
          {isTransferToCheck(order) && <TransferProof url={order.transfer_proof_url!} sentAt={order.transfer_proof_at!} total={order.total} />}
          <DeliverySection order={order} onUpdated={onUpdated} />
          <OrderReturns order={order} />
          {['confirmed', 'paid', 'sent'].includes(order.status) && !isTransferToCheck(order) && <InvoiceDelivery order={order} onUpdated={onUpdated} />}
          <OrderItems items={order.items} total={order.total} />
          <OrderFacts order={order} />
          <ChatBuyer order={order} />
        </div>
      </DrawerPanel>
      {refusal && <ReasonDialog kind={refusal} order={order} onClose={() => setRefusal(null)} onDone={onUpdated} />}
      {isDelivering && (
        <CreateDelivery
          order={order}
          onClose={() => setIsDelivering(false)}
          onCreated={(updated) => {
            setIsDelivering(false)
            onUpdated(updated)
          }}
        />
      )}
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
    ['Alamat kirim', order.address ?? '-'],
    ['Nomor PO pembeli', order.customer_po_no ?? '-'],
    ['Catatan', order.note ?? '-'],
    ...(order.confirmed_at ? [['Diterima', formatDay(order.confirmed_at)]] : []),
    ...(order.paid_at ? [['Lunas', formatDay(order.paid_at)], ['Harus siap', ready ? formatDay(ready) : '-']] : []),
    ...(order.sent_at ? [['Selesai dikirim', formatDay(order.sent_at)]] : []),
    ...(order.cancelled_at ? [['Dibatalkan', formatDay(order.cancelled_at)], ['Alasan', order.reject_reason ?? '-']] : []),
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
