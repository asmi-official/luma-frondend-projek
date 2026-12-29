import { useState } from 'react'
import { createReturnOrder, returnableDeliveriesOptions, type ReturnableDelivery, type ReturnOrder } from '../../api/returnOrder'
import { formatDay } from '../toko/orderStatus'
import { ReturnForm, type ReturnAgreement } from './ReturnForm'
import { SourcePicker, type ReturnSource } from './SourcePicker'
import { useReturnAction } from './useReturnAction'

const RESOLUTION_HINTS = {
  replacement: 'Dikirim dengan DO baru tanpa tagihan.',
  refund: 'Uangnya Anda transfer sendiri, lalu buktinya disimpan di return ini.',
}

const namedItems = ({ items }: ReturnableDelivery) => items.map(({ product_name, ...item }) => ({ ...item, name: product_name }))

const describeDelivery = (delivery: ReturnableDelivery): ReturnSource => ({
  no: delivery.do_no,
  party: delivery.buyer_name,
  goods: namedItems(delivery),
  note: `Diterima ${formatDay(delivery.received_at)}`,
})

type CreateReturnProps = { companyId?: string; onClose: () => void; onCreated: (order: ReturnOrder) => void }

/** First the delivery, then what was wrong with it */
export function CreateReturn({ companyId, onClose, onCreated }: CreateReturnProps) {
  const [delivery, setDelivery] = useState<ReturnableDelivery | null>(null)
  const create = useReturnAction((agreement: ReturnAgreement) => createReturnOrder({ delivery_order_id: delivery!.id, ...agreement }), onCreated)

  if (!delivery) {
    return (
      <SourcePicker
        companyId={companyId}
        options={returnableDeliveriesOptions}
        describe={describeDelivery}
        noun="DO"
        placeholder="Cari nomor DO, SO, atau customer..."
        emptyText="Belum ada DO yang sudah diterima customer. Return dibuat dari DO yang sudah selesai."
        onPick={setDelivery}
        onClose={onClose}
      />
    )
  }
  return (
    <ReturnForm
      title="Buat Return"
      subtitle={`${delivery.do_no}, ${delivery.buyer_name}`}
      items={namedItems(delivery)}
      otherParty="customer"
      resolutionHints={RESOLUTION_HINTS}
      send={create}
      onClose={onClose}
    />
  )
}
