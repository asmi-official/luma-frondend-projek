import { useQuery } from '@tanstack/react-query'
import { PackageCheck, Undo2, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { purchaseOrderDetailOptions, type PurchaseOrder } from '../../api/purchaseOrder'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu } from '../../lib/menuAccess'
import { BonusSection } from '../bonus-share/BonusSection'
import { PayableDrawer } from '../debts/PayableDrawer'
import DocumentRecord from '../global/DocumentRecord'
import DrawerPanel from '../global/DrawerPanel'
import InfoNote from '../global/InfoNote'
import PanelButton from '../global/PanelButton'
import { CreatePurchaseReturn } from '../purchase-return/CreatePurchaseReturn'
import { purchaseReturnPath } from '../purchase-return/purchaseReturnStatus'
import { formatDay } from '../toko/orderStatus'
import { ArrivalCard } from './ArrivalCard'
import { OrderBill } from './OrderBill'
import { OrderDocument } from './OrderDocument'
import { OrderExpenses } from './OrderExpenses'
import { OrderFacts } from './OrderFacts'
import { OrderGoods } from './OrderGoods'
import { GoodsPill, PaymentPill } from './OrderPills'
import { PaymentProof } from './PaymentProof'
import { describeGoods, isChangeRequested, restOf } from './purchaseOrderStatus'
import { ReceiveGoods } from './ReceiveGoods'
import { ReportToSupplier } from './ReportToSupplier'
import { StopPurchaseOrder } from './StopPurchaseOrder'

type Step = 'receive' | 'pay' | 'cancel' | 'close' | 'return'

type PurchaseOrderDrawerProps = {
  /** As it was in the list; the latest is loaded while the drawer is open */
  picked: PurchaseOrder
  onClose: () => void
}

/** One order to a supplier, with the steps that are still open */
export function PurchaseOrderDrawer({ picked, onClose }: PurchaseOrderDrawerProps) {
  const { data: order } = useQuery({ ...purchaseOrderDetailOptions(picked.id), initialData: picked })
  const [step, setStep] = useState<Step | null>(null)
  const { menus } = useAccess()
  const navigate = useNavigate()
  const close = () => setStep(null)

  const isWaiting = order.status === 'ordered' || order.status === 'partial'
  const needsPayment = order.status !== 'cancelled' && !order.paid_at
  const canReturn = order.receipts.length > 0 && canOpenMenu(menus, 'Return')
  const missing = order.items.flatMap((item) => (restOf(item) > 0 ? [{ ...item, quantity: restOf(item) }] : []))
  const arrivals = order.receipts.filter(({ return_order_id }) => !return_order_id)

  return (
    <>
      <DrawerPanel
        open
        onClose={onClose}
        title={order.po_no}
        description={`${order.company?.company_name ?? '-'}, ${formatDay(order.created_at)}`}
        headerExtra={
          <div className="flex flex-wrap gap-1.5 pt-1">
            <GoodsPill order={order} />
            <PaymentPill order={order} />
          </div>
        }
        footer={
          (needsPayment || isWaiting) && (
            <>
              {needsPayment && (
                <PanelButton isOutlined={isWaiting} icon={<Wallet size={18} />} onClick={() => setStep('pay')}>
                  {order.due_now < order.remaining ? 'Bayar DP' : order.paid > 0 ? 'Bayar Sisa' : 'Bayar'}
                </PanelButton>
              )}
              {isWaiting && (
                <PanelButton icon={<PackageCheck size={18} />} onClick={() => setStep('receive')}>
                  Terima Barang
                </PanelButton>
              )}
            </>
          )
        }
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          {isChangeRequested(order) && (
            <InfoNote title={`${order.change_requested_by} minta PO ini diubah`}>
              {order.change_request}
              <span className="block pt-1 text-[#6a7789]">PO yang terbit tidak bisa diubah. Kalau setuju, batalkan PO ini lalu buat yang baru.</span>
            </InfoNote>
          )}
          <OrderFacts order={order} />
          <OrderGoods order={order} />
          <OrderBill order={order} />
          {order.bonus && order.status !== 'cancelled' && <BonusSection order={order} bonus={order.bonus} />}
          {order.status === 'received' && <InfoNote>Barang PO ini sudah lengkap dan tidak bisa diterima lagi. Kalau mau belanja lagi, buat PO baru supaya nomornya beda.</InfoNote>}
          {arrivals.map((receipt, i) => (
            <ArrivalCard key={receipt.id} title={`Penerimaan ${i + 1}`} receipt={receipt} items={order.items} />
          ))}
          {isWaiting && order.receipts.length > 0 && <ReportToSupplier order={order} />}
          {order.status === 'partial' && (
            <InfoNote title={`Menunggu ${describeGoods(missing)}`}>Kalau supplier tidak bisa mengirim sisanya, tutup PO dengan alasan. Yang dibayar hanya barang yang diterima.</InfoNote>
          )}
          {order.status !== 'cancelled' && <OrderDocument order={order} />}
          {order.payments.map((payment) => (
            <PaymentProof key={payment.id} order={order} payment={payment} />
          ))}
          <OrderExpenses order={order} />
          <DocumentRecord
            steps={[
              { label: 'Diterbitkan', by: order.issued_by, at: order.created_at },
              { label: 'Minta diubah oleh supplier', by: order.change_requested_by, at: order.change_requested_at },
              { label: 'Disetujui supplier', by: order.approved_by, at: order.approved_at },
              ...order.receipts.map(({ return_order_id, recorded_by, created_at }) => ({
                label: return_order_id ? 'Barang pengganti dicatat' : 'Barang datang dicatat',
                by: recorded_by,
                at: created_at,
              })),
              ...order.payments.flatMap((payment) => [
                { label: 'Dibayar, dicatat', by: payment.recorded_by, at: payment.created_at },
                { label: payment.is_auto_confirmed ? 'Uang dikonfirmasi otomatis' : 'Uang diterima supplier', by: payment.received_by ?? 'Luma', at: payment.received_at },
                { label: 'Pembayaran dibatalkan', by: payment.cancelled_by, at: payment.cancelled_at },
              ]),
              { label: 'Sisanya ditutup', by: order.closed_by, at: order.closed_at },
              { label: 'Dibatalkan', by: order.cancelled_by, at: order.cancelled_at },
            ]}
            reason={order.close_reason ?? order.cancel_reason}
          />
          {canReturn && (
            <div className="flex">
              <PanelButton isOutlined icon={<Undo2 size={18} />} onClick={() => setStep('return')}>
                Buat Return
              </PanelButton>
            </div>
          )}
          {isWaiting && (
            <button type="button" onClick={() => setStep(order.status === 'ordered' ? 'cancel' : 'close')} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
              {order.status === 'ordered' ? 'Batalkan PO' : 'Sisanya Tidak Dikirim'}
            </button>
          )}
        </div>
      </DrawerPanel>
      {step === 'receive' && <ReceiveGoods order={order} onClose={close} />}
      {step === 'pay' && <PayableDrawer orderId={order.id} onClose={close} />}
      {(step === 'cancel' || step === 'close') && <StopPurchaseOrder kind={step} order={order} onClose={close} />}
      {step === 'return' && <CreatePurchaseReturn poNo={order.po_no} onClose={close} onCreated={({ id }) => navigate(purchaseReturnPath(id))} />}
    </>
  )
}
