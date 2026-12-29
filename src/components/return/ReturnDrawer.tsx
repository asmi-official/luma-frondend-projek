import { useQuery } from '@tanstack/react-query'
import { Truck } from 'lucide-react'
import { useState } from 'react'
import { cancelReturnOrder, refundReturn, returnOrderDetailOptions, salesReturnApproval, type ReturnOrder } from '../../api/returnOrder'
import { DeliveryCard } from '../delivery-order/DeliveryCard'
import DrawerPanel from '../global/DrawerPanel'
import EvidencePhoto from '../global/EvidencePhoto'
import FactList from '../global/FactList'
import InfoNote from '../global/InfoNote'
import ReasonForm from '../global/ReasonForm'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { CreateReplacement } from './CreateReplacement'
import { RefundForm } from './RefundForm'
import { ReturnApproval } from './ReturnApproval'
import { ReturnRecord, RefundProof } from './ReturnRecord'
import type { ReturnApprovalContext } from './returnParty'
import { cashOf, describeResolution, describeReturnItems, pendingItems, returnStatusOf } from './returnStatus'
import { RETURN_CHANGES, useReturnAction } from './useReturnAction'

const REFUND_FORM_ID = 'return-refund'
const PRIMARY_BUTTON = 'flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#4e5bd6] px-3 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:opacity-60'

type ReturnDrawerProps = {
  /** As it was in the list; the latest is loaded while the drawer is open */
  picked: ReturnOrder
  onClose: () => void
}

/** One return, with the one step it waits for */
export function ReturnDrawer({ picked, onClose }: ReturnDrawerProps) {
  const { data: order } = useQuery({ ...returnOrderDetailOptions(picked.id), initialData: picked })
  const [isSending, setIsSending] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const refund = useReturnAction((proof: File) => refundReturn({ id: picked.id, proof }))
  const cancel = useReturnAction(cancelReturnOrder)

  const status = returnStatusOf(order)
  const isOpen = order.status === 'open'
  const pending = pendingItems(order)
  const needsRefund = isOpen && order.resolution === 'refund'
  const needsReplacement = isOpen && order.resolution === 'replacement' && pending.length > 0
  // Once new goods arrived, the return can no longer be taken back
  const isProposal = order.status === 'proposed' || order.status === 'revising'
  // Nor once a bill was lowered by it
  const isOffset = Number(order.offset_amount) > 0
  const canCancel = isProposal || (needsRefund && !isOffset) || (needsReplacement && order.replacements.every(({ status }) => status === 'cancelled'))

  return (
    <>
      <DrawerPanel
        open
        onClose={onClose}
        title={order.return_no}
        description={`${order.company?.company_name ?? '-'}, ${formatDay(order.created_at)}`}
        headerExtra={<div className="pt-1"><StatusPill tone={status.tone}>{status.label}</StatusPill></div>}
        footer={
          needsReplacement ? (
            <button type="button" onClick={() => setIsSending(true)} className={PRIMARY_BUTTON}>
              <Truck size={18} />
              Buat DO Pengganti
            </button>
          ) : needsRefund ? (
            <button type="submit" form={REFUND_FORM_ID} disabled={refund.isPending} className={PRIMARY_BUTTON}>
              {refund.isPending ? 'Menyimpan...' : 'Simpan, Return Selesai'}
            </button>
          ) : null
        }
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          <FactList
            facts={[
              ...(order.delivery_order ? [['Untuk', order.delivery_order.do_no] as [string, string]] : []),
              ['Sales Order', order.sales_order.so_no],
              ['Customer', order.sales_order.buyer_name],
              [order.kind === 'damaged' ? 'Rusak' : 'Tidak bisa dikirim', describeReturnItems(order)],
              ['Alasan', order.reason],
              ['Penyelesaian', describeResolution(order)],
            ]}
          />
          {order.photo_url && <EvidencePhoto url={order.photo_url} title="Foto barang rusak" />}
          <ReturnApproval order={order} context={approvalOf(order)} />
          <ReturnRecord order={order} otherParty="customer" />
          {needsReplacement && (
            <InfoNote title={`Barang pengganti: ${describeReturnItems({ items: pending })}`}>Dikirim dengan DO baru tanpa tagihan. Return selesai sendiri setelah DO penggantinya diterima customer.</InfoNote>
          )}
          <Replacements order={order} />
          {needsRefund && (
            <RefundForm formId={REFUND_FORM_ID} amount={cashOf(order)} amountLabel="Transfer ke customer" account={order.refund_account} proofLabel="Bukti transfer" send={refund}>
              Setelah disimpan, return selesai dan penjualan di laporan berkurang sebesar itu. Transfernya Anda lakukan sendiri dari rekening usaha.
              {order.kind === 'unfulfilled' && ' Kalau semua barang pesanannya dikembalikan, transaksinya batal otomatis.'}
            </RefundForm>
          )}
          <RefundProof order={order} label="Uang dikembalikan" title="Bukti transfer" />
          {canCancel && (
            <button type="button" onClick={() => setIsCancelling(true)} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
              Batalkan Return
            </button>
          )}
        </div>
      </DrawerPanel>
      {isSending && <CreateReplacement order={order} onClose={() => setIsSending(false)} />}
      {isCancelling && (
        <ReasonForm
          title="Batalkan Return Ini?"
          subtitle={order.return_no}
          submitLabel="Ya, Batalkan"
          placeholder="Contoh: jumlahnya salah isi"
          hint="Customer ikut diberi tahu alasannya. Barangnya bisa di-return lagi dengan return baru."
          onSend={(reason) => cancel.mutateAsync({ id: order.id, reason })}
          onClose={() => setIsCancelling(false)}
        />
      )}
    </>
  )
}

const approvalOf = ({ sales_order: { buyer_name, contact_name, contact_phone } }: ReturnOrder): ReturnApprovalContext<ReturnOrder> => ({
  api: salesReturnApproval,
  party: { role: 'Customer', name: buyer_name, contact: contact_name, phone: contact_phone },
  restLabel: ({ kind }) => (kind === 'damaged' ? 'diterima' : 'belum dikirim'),
  changes: RETURN_CHANGES,
})

/** The new goods follow the same steps as any delivery, down to the signed note */
function Replacements({ order }: { order: ReturnOrder }) {
  const source = {
    id: order.sales_order.id,
    so_no: order.sales_order.so_no,
    items: order.items.map(({ sales_order_item, quantity, stock, made_to_order }) => ({ ...sales_order_item, quantity, stock, made_to_order })),
  }
  return order.replacements.map((delivery) => <DeliveryCard key={delivery.id} order={source} delivery={delivery} onUpdated={() => undefined} />)
}
