import type { FormEvent } from 'react'
import { useState } from 'react'
import { changePaymentTerms, confirmSalesOrder, type SalesOrder } from '../../api/salesOrder'
import { useDeliveryAction } from '../delivery-order/useDeliveryAction'
import { formatPacked, pricedTotal } from '../../utils/pack'
import { useWaitingShares } from '../bonus-share/useWaitingShares'
import { WaitingSharesField } from '../bonus-share/WaitingSharesField'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import MoneySummary from '../global/MoneySummary'
import { depositOf, isOnCredit, NEW_TERMS, toDraft } from '../payment-terms/terms'
import { OrderTermsField } from './OrderTermsField'
import { useOrderTerms } from './useOrderTerms'

const KINDS = {
  confirm: { title: 'Terima Pesanan', submit: 'Terima dan Kirim Invoice', send: confirmSalesOrder },
  change: { title: 'Ubah Cara Bayar', submit: 'Simpan dan Kirim Invoice', send: changePaymentTerms },
}

type OrderTermsFormProps = { kind: keyof typeof KINDS; order: SalesOrder; onClose: () => void; onDone: (order: SalesOrder) => void }

/** Accepting an order of the shop, or changing the terms before the customer paid anything */
export function OrderTermsForm({ kind, order, onClose, onDone }: OrderTermsFormProps) {
  const { title, submit, send } = KINDS[kind]
  const waiting = useWaitingShares({ company_id: order.company_id, phone: order.contact_phone, total: Math.round(Number(order.total)), isEnabled: kind === 'confirm' })
  const total = waiting.total
  const initial = kind === 'change' ? toDraft(order, order.deposit_refundable) : NEW_TERMS
  const terms = useOrderTerms({
    initial,
    total,
    phone: order.contact_phone,
    ownDebt: kind === 'change' && isOnCredit(initial) ? total - (initial.term === 'deposit' ? depositOf(initial, total) : 0) : 0,
  })
  const [message, setMessage] = useState<string | null>(null)
  const save = useDeliveryAction(send, (updated) => {
    onDone(updated)
    onClose()
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setMessage(null)
    const payload = terms.read()
    if (payload) save.mutate({ id: order.id, ...payload, ...waiting.payload }, { onError: (error) => setMessage(terms.readError(error)) })
  }

  return (
    <FormDrawer open onClose={onClose} title={title} width={520} onSubmit={handleSubmit} submitLabel={save.isPending ? 'Menyimpan...' : submit} isSaving={save.isPending || terms.isOverLimit || waiting.isTooMuch}>
      <FormErrorMessage message={message} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">
        {order.so_no}, {order.buyer_name}
      </p>
      {kind === 'change' && order.change_request && <InfoNote title="Permintaan customer">{order.change_request}</InfoNote>}
      <MoneySummary rows={order.items.map((item) => [`${item.product_name}, ${formatPacked(item)}`, pricedTotal({ ...item, price: Number(item.price) })])} total={['Total', waiting.subtotal]} />
      <WaitingSharesField waiting={waiting} />
      <OrderTermsField terms={terms} total={total} customer={{ phone: order.contact_phone, name: order.buyer_name }} />
    </FormDrawer>
  )
}
