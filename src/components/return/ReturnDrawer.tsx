import { useQuery } from '@tanstack/react-query'
import { Truck } from 'lucide-react'
import { useState } from 'react'
import { cancelReturnOrder, refundReturn, returnOrderDetailOptions, type ReturnOrder } from '../../api/returnOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { DeliveryCard } from '../delivery-order/DeliveryCard'
import DocumentRecord from '../global/DocumentRecord'
import DrawerPanel from '../global/DrawerPanel'
import EvidencePhoto from '../global/EvidencePhoto'
import FactList from '../global/FactList'
import ReasonForm from '../global/ReasonForm'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { CreateReplacement } from './CreateReplacement'
import { RefundForm, type RefundValues } from './RefundForm'
import { describeReturnItems, pendingItems, returnStatusOf } from './returnStatus'
import { useReturnAction } from './useReturnAction'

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
  const refund = useReturnAction(({ amount, proof }: RefundValues) => refundReturn({ id: picked.id, amount, proof }))
  const cancel = useReturnAction(cancelReturnOrder)

  const status = returnStatusOf(order)
  const isOpen = order.status === 'open'
  const pending = pendingItems(order)
  const needsRefund = isOpen && order.resolution === 'refund'
  const needsReplacement = isOpen && order.resolution === 'replacement' && pending.length > 0
  // Once new goods arrived, the return can no longer be taken back
  const canCancel = needsRefund || (needsReplacement && order.replacements.every(({ status }) => status === 'cancelled'))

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
              ['Untuk', order.delivery_order.do_no],
              ['Sales Order', order.sales_order.so_no],
              ['Customer', order.sales_order.buyer_name],
              ['Rusak', describeReturnItems(order)],
              ['Alasan', order.reason],
              ['Disetujui customer', order.approved_by],
              ['Penyelesaian', order.resolution === 'replacement' ? 'Barang pengganti' : 'Uang kembali'],
            ]}
          />
          <EvidencePhoto url={order.photo_url} title="Foto barang rusak" />
          <DocumentRecord
            steps={[
              { label: 'Diterbitkan', by: order.issued_by, at: order.created_at },
              { label: 'Diselesaikan', by: order.finished_by, at: order.finished_at },
              { label: 'Dibatalkan', by: order.cancelled_by, at: order.cancelled_at },
            ]}
            reason={order.cancel_reason}
          />
          {needsReplacement && (
            <div className="rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] text-[#4d5057]">
              <p className="font-semibold">Barang pengganti: {describeReturnItems({ items: pending })}</p>
              <p>Dikirim dengan DO baru tanpa tagihan. Return selesai sendiri setelah DO penggantinya diterima customer.</p>
            </div>
          )}
          <Replacements order={order} />
          {needsRefund && (
            <RefundForm
              formId={REFUND_FORM_ID}
              lines={order.items.map(({ id, quantity, sales_order_item: { product_name, unit, price } }) => ({ id, name: product_name, unit, quantity, price: Number(price) }))}
              amountLabel="Uang yang dikembalikan"
              proofLabel="Bukti transfer"
              describe={(amount) => (
                <>
                  Setelah disimpan, return selesai dan penjualan di laporan berkurang <b>{amount}</b>. Transfernya Anda lakukan sendiri dari rekening usaha.
                </>
              )}
              send={refund}
            />
          )}
          {order.refund_proof_url && (
            <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
              <h3 className="flex justify-between gap-3 text-sm font-semibold text-[#20242d]">
                <span>Uang dikembalikan</span>
                <span>{formatRupiahWithPrefix(Number(order.refund_amount))}</span>
              </h3>
              <EvidencePhoto url={order.refund_proof_url} title="Bukti transfer" />
            </section>
          )}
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
          hint="Tersimpan bersama return ini dan tidak bisa dihapus. Barangnya bisa di-return lagi dengan return baru."
          onSend={(reason) => cancel.mutateAsync({ id: order.id, reason })}
          onClose={() => setIsCancelling(false)}
        />
      )}
    </>
  )
}

/** The new goods follow the same steps as any delivery, down to the signed note */
function Replacements({ order }: { order: ReturnOrder }) {
  const source = {
    id: order.sales_order.id,
    so_no: order.sales_order.so_no,
    items: order.items.map(({ sales_order_item, quantity, stock, made_to_order }) => ({ ...sales_order_item, quantity, stock, made_to_order })),
  }
  return order.replacements.map((delivery) => <DeliveryCard key={delivery.id} order={source} delivery={delivery} onUpdated={() => undefined} />)
}
