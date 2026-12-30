import { useState, type FormEvent } from 'react'
import { createUnfulfilledReturn, type ReturnOrder, type UnsentOrder } from '../../api/returnOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { describeGoods } from '../purchase-order/purchaseOrderStatus'
import { BillOffset } from './BillOffset'
import { ReasonField } from './ReasonField'
import { toGoods, toReturnItems, valueOfGoods, type ReturnQuantities } from './returnGoods'
import { MoneyTotal, ReturnQuantitiesField } from './ReturnQuantitiesField'
import { useReturnAction } from './useReturnAction'

type UnfulfilledFormProps = { order: UnsentOrder; onClose: () => void; onCreated: (order: ReturnOrder) => void }

/** Goods that can not be delivered: how many, and what then happens to the rest of the order */
export function UnfulfilledForm({ order, onClose, onCreated }: UnfulfilledFormProps) {
  const [quantities, setQuantities] = useState<ReturnQuantities>({})
  const [reason, setReason] = useState('')
  const [isChecked, setIsChecked] = useState(false)
  const create = useReturnAction(createUnfulfilledReturn, onCreated)

  const goods = toGoods(order.items).filter(({ rest }) => rest > 0)
  const value = valueOfGoods(goods, quantities)
  const items = toReturnItems(quantities)
  const kept = goods.map(({ item_id, rest, ...item }) => ({ ...item, quantity: rest - (quantities[item_id] ?? 0) })).filter(({ quantity }) => quantity > 0)
  const isWhole = kept.length === 0 && order.items.every(({ quantity, rest }) => rest === quantity)

  const missing = { items: items.length === 0 ? 'Isi jumlah minimal untuk 1 produk' : undefined, reason: reason.trim() ? undefined : 'Alasan wajib diisi' }
  const problem = isChecked ? missing : { items: undefined, reason: undefined }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setIsChecked(true)
    if (!missing.items && !missing.reason) create.mutate({ sales_order_id: order.id, items, reason: reason.trim() })
  }

  let next = 'Isi jumlah hasil kesepakatan dengan customer. Sisanya tetap Anda kirim.'
  if (isWhole && order.remaining > 0) next = 'Semua barang tidak jadi dikirim, jadi setelah customer setuju pesanan ini berhenti.'
  else if (isWhole) next = 'Semua barang dikembalikan, jadi setelah customer setuju pesanan ini berhenti, dan transaksinya batal otomatis setelah uangnya kembali.'
  else if (items.length > 0) next = kept.length > 0 ? `Sisa pesanan tetap jalan: ${describeGoods(kept)}.` : 'Tidak ada lagi yang perlu dikirim setelah ini.'

  return (
    <FormDrawer open onClose={onClose} title="Buat Return" width={520} onSubmit={handleSubmit} submitLabel={create.isPending ? 'Mengirim...' : 'Kirim ke Customer'} isSaving={create.isPending}>
      <FormErrorMessage message={create.isError ? getApiErrorMessage(create.error, 'Return gagal dikirim. Silakan coba lagi.') : null} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">
        {order.so_no}, {order.buyer_name}
      </p>
      <div className="flex w-full flex-col gap-2">
        <FieldLabel required>Jumlah yang tidak bisa dikirim</FieldLabel>
        <ReturnQuantitiesField goods={goods} value={quantities} onChange={setQuantities} restLabel="belum dikirim" showsMoney />
        {problem.items && <p role="alert" className="text-xs text-[#d32f2f]">{problem.items}</p>}
      </div>
      {order.remaining > 0 ? <BillOffset remaining={order.remaining} refund={value} /> : <MoneyTotal label="Uang dikembalikan" amount={value} />}
      <ReasonField value={reason} onChange={setReason} placeholder="Contoh: bahan bakunya habis" error={problem.reason} />
      <InfoNote>{next}</InfoNote>
    </FormDrawer>
  )
}
