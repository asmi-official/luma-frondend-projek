import { useQuery } from '@tanstack/react-query'
import { PackageCheck } from 'lucide-react'
import { useState } from 'react'
import { cancelPurchaseReturn, purchaseReturnDetailOptions, receiveRefund, receiveReplacement, type PurchaseReturn } from '../../api/purchaseReturn'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import DocumentRecord from '../global/DocumentRecord'
import DrawerPanel from '../global/DrawerPanel'
import EvidencePhoto from '../global/EvidencePhoto'
import FactList from '../global/FactList'
import InfoNote from '../global/InfoNote'
import PanelButton from '../global/PanelButton'
import ReasonForm from '../global/ReasonForm'
import StatusPill from '../global/StatusPill'
import { ArrivalCard } from '../purchase-order/ArrivalCard'
import { ArrivalForm } from '../purchase-order/ArrivalForm'
import { describeGoods } from '../purchase-order/purchaseOrderStatus'
import { usePurchaseAction } from '../purchase-order/usePurchaseAction'
import { RefundForm, type RefundValues } from '../return/RefundForm'
import { formatDay } from '../toko/orderStatus'
import { describeReturned, purchaseReturnStatusOf, returnedGoods } from './purchaseReturnStatus'

const REFUND_FORM_ID = 'purchase-return-refund'

type PurchaseReturnDrawerProps = {
  /** As it was in the list; the latest is loaded while the drawer is open */
  picked: PurchaseReturn
  onClose: () => void
}

/** One return to a supplier, with the one step it waits for */
export function PurchaseReturnDrawer({ picked, onClose }: PurchaseReturnDrawerProps) {
  const { data: order } = useQuery({ ...purchaseReturnDetailOptions(picked.id), initialData: picked })
  const [step, setStep] = useState<'replacement' | 'cancel' | null>(null)
  const refund = usePurchaseAction(({ amount, proof }: RefundValues) => receiveRefund({ id: picked.id, amount, proof }))
  const cancel = usePurchaseAction(cancelPurchaseReturn)

  const status = purchaseReturnStatusOf(order)
  const goods = returnedGoods(order)
  const missing = goods.filter(({ rest }) => rest > 0)
  const isOpen = order.status === 'open'
  const needsRefund = isOpen && order.resolution === 'refund'
  const needsReplacement = isOpen && order.resolution === 'replacement'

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
            <PanelButton icon={<PackageCheck size={18} />} onClick={() => setStep('replacement')}>Terima Pengganti</PanelButton>
          ) : needsRefund ? (
            <PanelButton type="submit" form={REFUND_FORM_ID} disabled={refund.isPending}>
              {refund.isPending ? 'Menyimpan...' : 'Simpan, Return Selesai'}
            </PanelButton>
          ) : null
        }
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          <FactList
            facts={[
              ['Untuk', order.purchase_order.po_no],
              ['Supplier', order.purchase_order.supplier_name],
              ['Rusak', describeReturned(order)],
              ['Alasan', order.reason],
              ['Disetujui supplier', order.approved_by],
              ['Penyelesaian', order.resolution === 'replacement' ? 'Barang pengganti' : 'Uang kembali'],
            ]}
          />
          <EvidencePhoto url={order.photo_url} title="Foto barang rusak" />
          {order.receipts.map((receipt, i) => (
            <ArrivalCard key={receipt.id} title={`Pengganti ${i + 1}`} receipt={receipt} items={goods} />
          ))}
          <DocumentRecord
            steps={[
              { label: 'Diterbitkan', by: order.issued_by, at: order.created_at },
              { label: 'Diselesaikan', by: order.finished_by, at: order.finished_at },
              { label: 'Dibatalkan', by: order.cancelled_by, at: order.cancelled_at },
            ]}
            reason={order.cancel_reason}
          />
          {needsReplacement && (
            <InfoNote title={`Menunggu ${describeGoods(missing.map((item) => ({ ...item, quantity: item.rest })))}`}>
              Saat datang, stok bertambah lagi tanpa tagihan baru, lalu return selesai.
            </InfoNote>
          )}
          {needsRefund && (
            <RefundForm
              formId={REFUND_FORM_ID}
              lines={goods}
              amountLabel="Uang yang diterima"
              proofLabel="Bukti transfer dari supplier"
              describe={(amount) => (
                <>
                  Setelah disimpan, return selesai dan Pengeluaran berkurang <b>{amount}</b> di tanggal hari ini.
                </>
              )}
              send={refund}
            />
          )}
          {order.refund_proof_url && (
            <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
              <h3 className="flex justify-between gap-3 text-sm font-semibold text-[#20242d]">
                <span>Uang diterima</span>
                <span>{formatRupiahWithPrefix(Number(order.refund_amount))}</span>
              </h3>
              <EvidencePhoto url={order.refund_proof_url} title="Bukti transfer dari supplier" />
            </section>
          )}
          {isOpen && order.receipts.length === 0 && (
            <button type="button" onClick={() => setStep('cancel')} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
              Batalkan Return
            </button>
          )}
        </div>
      </DrawerPanel>
      {step === 'replacement' && (
        <ArrivalForm
          title="Terima Pengganti"
          subtitle={`${order.return_no}, ${order.purchase_order.supplier_name}`}
          submitLabel="Simpan"
          goods={missing.map((item) => ({ ...item, note: `Dikembalikan ${formatQuantity(item.quantity)} ${item.unit}` }))}
          onSend={(arrival) => receiveReplacement({ id: order.id, ...arrival })}
          onClose={() => setStep(null)}
        />
      )}
      {step === 'cancel' && (
        <ReasonForm
          title="Batalkan Return Ini?"
          subtitle={order.return_no}
          submitLabel="Ya, Batalkan"
          placeholder="Contoh: jumlahnya salah isi"
          hint="Tersimpan bersama return ini dan tidak bisa dihapus. Barangnya masuk stok lagi."
          onSend={(reason) => cancel.mutateAsync({ id: order.id, reason })}
          onClose={() => setStep(null)}
        />
      )}
    </>
  )
}
