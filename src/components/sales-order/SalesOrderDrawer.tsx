import { MessageCircle } from 'lucide-react'
import { useState } from 'react'
import type { SalesOrder } from '../../api/salesOrder'
import { whatsappUrl } from '../../lib/whatsapp'
import { CreateDelivery } from '../delivery-order/CreateDelivery'
import { DeliverySection } from '../delivery-order/DeliverySection'
import DrawerPanel from '../global/DrawerPanel'
import OrderItems from '../toko/OrderItems'
import { formatDay, isPartlyPaid, isTransferToCheck } from '../toko/orderStatus'
import { CancelSalesOrder } from './CancelSalesOrder'
import { CustomerRefund } from './CustomerRefund'
import { InvoiceDelivery } from './InvoiceDelivery'
import { OrderFacts } from './OrderFacts'
import { OrderReturns } from './OrderReturns'
import { OrderTermsForm } from './OrderTermsForm'
import { OrderCredits } from './OrderCredits'
import { PaymentProgress } from './PaymentProgress'
import { ReasonDialog } from './ReasonDialog'
import { SalesOrderActions, type OrderStep } from './SalesOrderActions'
import { SalesOrderPills } from './SalesOrderPills'
import { ShippingHold } from './ShippingHold'
import { TransferCheck } from './TransferCheck'
import { TransferSummary } from './TransferSummary'

type SalesOrderDrawerProps = { order: SalesOrder; onClose: () => void; onUpdated: (order: SalesOrder) => void; onOpenDelivery: (id: string) => void }

/** One Sales Order for the supplier, with the one step it waits for at the bottom */
export function SalesOrderDrawer({ order, onClose, onUpdated, onOpenDelivery }: SalesOrderDrawerProps) {
  const [step, setStep] = useState<OrderStep | 'terms' | null>(null)
  const close = () => setStep(null)

  return (
    <>
      <DrawerPanel
        open
        onClose={onClose}
        title={order.so_no}
        description={`${order.company?.company_name ?? '-'}, ${formatDay(order.created_at)}`}
        headerExtra={<div className="pt-1"><SalesOrderPills order={order} /></div>}
        footer={<SalesOrderActions order={order} onStep={setStep} />}
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          {isTransferToCheck(order) && <TransferCheck order={order} onUpdated={onUpdated} />}
          {order.payment_term === 'full' && isPartlyPaid(order) && !isTransferToCheck(order) && <TransferSummary order={order} />}
          {order.refund_due && <CustomerRefund order={order} onUpdated={onUpdated} />}
          <ShippingHold order={order} onUpdated={onUpdated} />
          <PaymentProgress order={order} onChangeTerms={() => setStep('terms')} />
          <DeliverySection order={order} onOpenDelivery={onOpenDelivery} />
          <OrderReturns order={order} />
          {['confirmed', 'paid', 'sent'].includes(order.status) && !isTransferToCheck(order) && <InvoiceDelivery order={order} onUpdated={onUpdated} />}
          <OrderItems items={order.items} total={order.total} discount_amount={order.discount_amount} />
          <OrderCredits order={order} />
          <OrderFacts order={order} />
          <ChatBuyer order={order} />
          {canCallOff(order) && (
            <button type="button" onClick={() => setStep('cancel')} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
              Batalkan Pesanan
            </button>
          )}
        </div>
      </DrawerPanel>
      {step === 'cancel' && <CancelSalesOrder order={order} onClose={close} onDone={onUpdated} />}
      {step === 'reject' && <ReasonDialog kind="reject" order={order} onClose={close} onDone={onUpdated} />}
      {(step === 'confirm' || step === 'terms') && <OrderTermsForm kind={step === 'confirm' ? 'confirm' : 'change'} order={order} onClose={close} onDone={onUpdated} />}
      {step === 'deliver' && (
        <CreateDelivery
          order={order}
          onClose={close}
          onCreated={onOpenDelivery}
        />
      )}
    </>
  )
}

/** Work already began on a deposit or on credit, but nothing left yet; later only a return can undo it */
const canCallOff = (order: SalesOrder) =>
  order.status === 'paid' && !order.paid_at && !isTransferToCheck(order) && [...order.deliveries, ...order.returns].every(({ status }) => status === 'cancelled')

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
