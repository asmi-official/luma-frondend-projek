import { useQuery } from '@tanstack/react-query'
import { PackageCheck } from 'lucide-react'
import { useState } from 'react'
import { cancelPurchaseReturn, purchaseReturnApproval, purchaseReturnDetailOptions, receiveRefund, receiveReplacement, type PurchaseReturn } from '../../api/purchaseReturn'
import { formatQuantity } from '../../utils/quantity'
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
import { PURCHASE_CHANGES, usePurchaseAction } from '../purchase-order/usePurchaseAction'
import { RefundForm } from '../return/RefundForm'
import { ReturnApproval } from '../return/ReturnApproval'
import type { ReturnApprovalContext } from '../return/returnParty'
import { RefundProof, ReturnRecord } from '../return/ReturnRecord'
import { cashOf, describeResolution } from '../return/returnStatus'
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
  const refund = usePurchaseAction((proof: File) => receiveRefund({ id: picked.id, proof }))
  const cancel = usePurchaseAction(cancelPurchaseReturn)

  const status = purchaseReturnStatusOf(order)
  const goods = returnedGoods(order)
  const missing = goods.filter(({ rest }) => rest > 0)
  const isOpen = order.status === 'open'
  const isWaiting = order.status === 'proposed' || order.status === 'revising'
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
              ['Penyelesaian', describeResolution(order)],
            ]}
          />
          {order.photo_url && <EvidencePhoto url={order.photo_url} title="Foto barang rusak" />}
          <ReturnApproval order={order} context={approvalOf(order)} />
          {order.receipts.map((receipt, i) => (
            <ArrivalCard key={receipt.id} title={`Pengganti ${i + 1}`} receipt={receipt} items={goods} />
          ))}
          <ReturnRecord order={order} otherParty="supplier" />
          {needsReplacement && (
            <InfoNote title={`Menunggu ${describeGoods(missing.map((item) => ({ ...item, quantity: item.rest })))}`}>
              Saat datang, stok bertambah lagi tanpa tagihan baru, lalu return selesai.
            </InfoNote>
          )}
          {needsRefund && (
            <RefundForm formId={REFUND_FORM_ID} amount={cashOf(order)} amountLabel="Uang yang diterima" account={null} proofLabel="Bukti transfer dari supplier" send={refund}>
              {order.refund_account && `Supplier diminta mentransfer ke ${order.refund_account}. `}
              Setelah disimpan, return selesai dan Pengeluaran berkurang sebesar itu di tanggal hari ini.
            </RefundForm>
          )}
          <RefundProof order={order} label="Uang diterima" title="Bukti transfer dari supplier" />
          {(isWaiting || (isOpen && order.receipts.length === 0 && Number(order.offset_amount) === 0)) && (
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
          hint={isWaiting ? 'Supplier ikut diberi tahu alasannya.' : 'Supplier ikut diberi tahu alasannya. Barangnya masuk stok lagi.'}
          onSend={(reason) => cancel.mutateAsync({ id: order.id, reason })}
          onClose={() => setStep(null)}
        />
      )}
    </>
  )
}

const approvalOf = ({ purchase_order: { supplier_name, supplier_contact, supplier_phone } }: PurchaseReturn): ReturnApprovalContext<PurchaseReturn> => ({
  api: purchaseReturnApproval,
  party: { role: 'Supplier', name: supplier_name, contact: supplier_contact, phone: supplier_phone },
  restLabel: () => 'diterima',
  hasDecimals: true,
  changes: PURCHASE_CHANGES,
})
