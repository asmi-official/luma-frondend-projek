import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { createReturnOrder, returnableDeliveriesOptions, unsentOrdersOptions, type ReturnableDelivery, type ReturnKind, type ReturnOrder, type UnsentOrder } from '../../api/returnOrder'
import DrawerPanel from '../global/DrawerPanel'
import LabeledField from '../global/LabeledField'
import SegmentedChoice from '../global/SegmentedChoice'
import { formatDay } from '../toko/orderStatus'
import { ReturnForm, type ReturnProposal } from './ReturnForm'
import { toGoods } from './returnGoods'
import { SourcePicker, type ReturnSource } from './SourcePicker'
import { UnfulfilledForm } from './UnfulfilledForm'
import { useReturnAction } from './useReturnAction'

const resolutionHints = (remaining: number) => ({
  replacement: 'Dikirim dengan DO baru tanpa tagihan.',
  refund: remaining > 0 ? 'Pesanan ini belum lunas, jadi nilainya memotong sisa tagihan.' : 'Uangnya Anda transfer sendiri, lalu buktinya disimpan di return ini.',
})

const KINDS: { value: ReturnKind; label: string }[] = [
  { value: 'damaged', label: 'Barang Rusak' },
  { value: 'unfulfilled', label: 'Tidak Bisa Dipenuhi' },
]

const describeDelivery = (delivery: ReturnableDelivery): ReturnSource => ({
  no: delivery.do_no,
  party: delivery.buyer_name,
  goods: toGoods(delivery.items),
  note: `Diterima ${formatDay(delivery.received_at)}`,
})

const describeOrder = (order: UnsentOrder): ReturnSource => ({
  no: order.so_no,
  party: order.buyer_name,
  goods: toGoods(order.items),
  note: order.has_shipped ? 'Sebagian sudah dikirim' : 'Belum ada yang dikirim',
})

type CreateReturnProps = { companyId?: string; onClose: () => void; onCreated: (order: ReturnOrder) => void }

/** First why, then the delivery or the order it is about, then the amounts */
export function CreateReturn({ companyId, onClose, onCreated }: CreateReturnProps) {
  const [kind, setKind] = useState<ReturnKind>('damaged')
  const [delivery, setDelivery] = useState<ReturnableDelivery | null>(null)
  const [order, setOrder] = useState<UnsentOrder | null>(null)

  if (delivery) return <DamagedForm delivery={delivery} onClose={onClose} onCreated={onCreated} />
  if (order) return <UnfulfilledForm order={order} onClose={onClose} onCreated={onCreated} />

  const shared = {
    companyId,
    onClose,
    header: (
      <LabeledField label="Kenapa dikembalikan?">
        <SegmentedChoice label="Kenapa dikembalikan?" options={KINDS} value={kind} onChange={setKind} />
      </LabeledField>
    ),
  }
  return kind === 'damaged' ? (
    <SourcePicker
      key={kind}
      {...shared}
      options={returnableDeliveriesOptions}
      describe={describeDelivery}
      noun="DO"
      description="Pilih DO yang barangnya rusak."
      placeholder="Cari nomor DO, SO, atau customer..."
      emptyText="Belum ada DO yang sudah diterima customer. Barang rusak dikembalikan dari DO yang sudah selesai."
      onPick={setDelivery}
    />
  ) : (
    <SourcePicker
      key={kind}
      {...shared}
      options={unsentOrdersOptions}
      describe={describeOrder}
      noun="Sales Order"
      description="Pilih pesanan yang sudah berjalan tetapi tidak bisa dipenuhi."
      placeholder="Cari nomor SO atau customer..."
      emptyText="Tidak ada pesanan berjalan yang barangnya belum dikirim."
      onPick={setOrder}
    />
  )
}

function DamagedForm({ delivery, onClose, onCreated }: { delivery: ReturnableDelivery } & Omit<CreateReturnProps, 'companyId'>) {
  const create = useReturnAction((proposal: ReturnProposal) => createReturnOrder({ delivery_order_id: delivery.id, ...proposal }), onCreated)
  return (
    <ReturnForm
      title="Buat Return"
      subtitle={`${delivery.do_no}, ${delivery.buyer_name}`}
      goods={toGoods(delivery.items)}
      otherParty="Customer"
      resolutionHints={resolutionHints(delivery.remaining)}
      remaining={delivery.remaining}
      note="Customer menerima usulannya di WhatsApp. Return baru resmi setelah customer setuju."
      send={create}
      onClose={onClose}
    />
  )
}

/** Straight from one order, so there is nothing to pick */
export function CreateOrderReturn({ orderId, orderNo, onClose, onCreated }: { orderId: string; orderNo?: string } & Omit<CreateReturnProps, 'companyId'>) {
  const { data, isPending, isError } = useQuery(unsentOrdersOptions({ order_id: orderId, page: 1, limit: 1 }))
  const order = data?.data[0]
  if (order) return <UnfulfilledForm order={order} onClose={onClose} onCreated={onCreated} />

  let message = 'Semua barang pesanan ini sudah dikirim atau sudah ada di Return. Untuk barang yang rusak, buka menu Return lalu pilih DO-nya.'
  if (isPending) message = 'Memuat barang...'
  else if (isError) message = 'Barang gagal dimuat. Silakan coba lagi.'
  return (
    <DrawerPanel open onClose={onClose} title="Buat Return" description={orderNo} width={520}>
      <p className="px-6 py-14 text-center text-sm leading-[1.5] text-[#6a7789]">{message}</p>
    </DrawerPanel>
  )
}
