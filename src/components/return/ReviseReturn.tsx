import { useQuery, type UseMutationResult } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import type { RevisableGoods, ReviseReturnPayload } from '../../api/returnApproval'
import type { ReturnDocument } from '../../api/returnOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatDateTime } from '../../utils/date'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { RefundAmountField, refundProblem } from './RefundAmountField'
import { toReturnItems, valueOfGoods, type ReturnQuantities } from './returnGoods'
import { MoneyTotal, ReturnQuantitiesField } from './ReturnQuantitiesField'
import type { ReturnApprovalContext } from './returnParty'

type ReviseReturnProps<T extends ReturnDocument> = {
  order: T
  context: ReturnApprovalContext<T>
  send: UseMutationResult<T, Error, ReviseReturnPayload>
  onClose: () => void
}

/** New amounts after talking it over, which the other side has to agree on again */
export function ReviseReturn<T extends ReturnDocument>({ order, context: { api, party, restLabel, hasDecimals }, send, onClose }: ReviseReturnProps<T>) {
  const { data: goods, isError } = useQuery(api.goodsOptions(order.id))
  const [edited, setEdited] = useState<ReturnQuantities | null>(null)
  const [amount, setAmount] = useState<number | null>(null)
  const [isChecked, setIsChecked] = useState(false)
  const quantities = edited ?? toQuantities(goods ?? [])

  const max = valueOfGoods(goods ?? [], quantities)
  const items = toReturnItems(quantities)
  const isRefund = order.resolution === 'refund'
  const hasFreeAmount = isRefund && order.kind === 'damaged'
  const amountProblem = hasFreeAmount ? refundProblem(amount, max) : undefined
  let problem: string | null = null
  if (isError) problem = 'Barang gagal dimuat. Tutup lalu buka lagi.'
  else if (isChecked && items.length === 0) problem = 'Isi jumlah minimal untuk 1 barang'
  else if (send.isError) problem = getApiErrorMessage(send.error, 'Usulan gagal dikirim. Silakan coba lagi.')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setIsChecked(true)
    if (goods && items.length > 0 && !amountProblem) send.mutate({ id: order.id, items, refund_amount: hasFreeAmount ? (amount ?? undefined) : undefined }, { onSuccess: onClose })
  }

  return (
    <FormDrawer open onClose={onClose} title="Ubah Jumlah" width={520} onSubmit={handleSubmit} submitLabel={send.isPending ? 'Mengirim...' : `Kirim ke ${party.role}`} isSaving={send.isPending || !goods}>
      <FormErrorMessage message={problem} />
      <p className="text-[13px] text-[#6a7789]">{order.return_no}</p>
      <ReturnQuantitiesField goods={goods ?? []} value={quantities} onChange={setEdited} restLabel={restLabel(order)} hasDecimals={hasDecimals} showsMoney={isRefund} />
      {hasFreeAmount && max > 0 && <RefundAmountField label="Uang yang dikembalikan" max={max} value={amount} onChange={setAmount} error={amountProblem} />}
      {isRefund && !hasFreeAmount && <MoneyTotal label="Uang dikembalikan" amount={max} />}
      <ProposalHistory order={order} />
      <InfoNote>Setiap kali jumlahnya berubah, {party.role.toLowerCase()} harus setuju lagi.</InfoNote>
    </FormDrawer>
  )
}

const toQuantities = (goods: RevisableGoods[]): ReturnQuantities => Object.fromEntries(goods.map(({ item_id, quantity }) => [item_id, quantity]))

function ProposalHistory({ order: { history } }: { order: ReturnDocument }) {
  return (
    <div className="w-full rounded-lg bg-[#fafafb] px-3 py-2 text-xs leading-[1.6] break-words text-[#5d6979]">
      <p className="font-semibold">Riwayat jumlah</p>
      <ul>
        {history.map(({ type, at, by, text }) => (
          <li key={at}>
            {formatDateTime(at)}, {by}: {type === 'proposed' ? text : `minta diubah, "${text}"`}
          </li>
        ))}
      </ul>
    </div>
  )
}
