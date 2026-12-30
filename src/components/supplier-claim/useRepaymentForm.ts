import { useState } from 'react'
import type { RepaymentMethod } from '../../api/debitNote'
import { useSendRepayment, type RepaymentOptions, type RepaymentPayload, type SupplierDebitNote } from '../../api/supplierDebitNote'
import type { Attachment } from '../../utils/attachment'
import { toIsoDate } from '../../utils/period'

/** How the supplier pays the claim, or a part of it */
export function useRepaymentForm(note: SupplierDebitNote, options: RepaymentOptions) {
  const today = toIsoDate(new Date())
  const [method, setMethod] = useState<RepaymentMethod>(options.goods ? 'goods' : 'transfer')
  const [name, setName] = useState(note.approved_by ?? note.supplier.contact)
  const [amount, setAmount] = useState<number | null>(note.remaining)
  const [quantity, setQuantity] = useState(note.remaining_quantity ?? 0)
  const [orderId, setOrderId] = useState(options.orders[0]?.id ?? '')
  const [sentOn, setSentOn] = useState(today)
  const [proof, setProof] = useState<Attachment | null>(null)
  const send = useSendRepayment(note.id)

  const order = options.orders.find(({ id }) => id === orderId)
  const isGoods = method === 'goods'
  const isTooMuch = !isGoods && (amount ?? 0) > note.remaining
  const hasAmount = isGoods ? quantity > 0 : method === 'offset' ? order !== undefined : Boolean(amount) && !isTooMuch
  // Goods can be sent without a delivery note, because they are counted when they arrive
  const isReady = Boolean(name.trim() && sentOn) && hasAmount && (isGoods || Boolean(proof?.file))

  const submit = () => {
    if (!isReady) return
    const payload: RepaymentPayload = { name: name.trim(), method, sent_on: sentOn, proof: proof?.file }
    if (isGoods) payload.quantity = quantity
    if (method === 'transfer') payload.amount = amount!
    if (method === 'offset') payload.purchase_order_id = orderId
    send.mutate(payload)
  }

  return {
    today, order, isTooMuch, isReady, submit, send,
    values: { method, name, amount, quantity, orderId, sentOn, proof },
    change: {
      method: (next: RepaymentMethod) => {
        setMethod(next)
        // Only goods can still be on their way
        setSentOn(today)
        setProof(null)
      },
      name: setName, amount: setAmount, quantity: setQuantity, orderId: setOrderId, sentOn: setSentOn, proof: setProof,
    },
  }
}

export type RepaymentFormState = ReturnType<typeof useRepaymentForm>
