import TextField from '@mui/material/TextField'
import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { priceChoicesOptions, saveDebitNote, type DebitNoteDetail, type PriceChoice } from '../../api/debitNote'
import { getApiErrorMessage } from '../../lib/apiError'
import { attachmentFromUrl } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { ProofField } from '../claim/ProofField'
import DrawerPanel from '../global/DrawerPanel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import { ClaimedTotal } from './ClaimedTotal'
import { claimedItems, differenceOf, isTooHigh, needsProof, startPrices, toPriceItems } from './priceClaim'
import { PriceItemCard } from './PriceItemCard'
import { ProofList } from './ProofList'
import { useNoteAction } from './useNoteAction'

type PriceClaimFormProps = {
  branchId: string
  orderId: string
  /** A claim the supplier wants changed; null = a new one */
  note: DebitNoteDetail | null
  onClose: () => void
  onSent: (note: DebitNoteDetail) => void
}

/** The goods of one order with the price they should have had */
export function PriceClaimForm({ branchId, orderId, note, onClose, onSent }: PriceClaimFormProps) {
  const { data, isPending, isError } = useQuery({ ...priceChoicesOptions({ company_id: branchId, order_id: orderId, note_id: note?.id }), gcTime: 0 })
  const order = data?.[0]
  if (order) return <Form order={order} note={note} onClose={onClose} onSent={onSent} />
  return (
    <DrawerPanel open onClose={onClose} title="Salah Harga">
      <p className="px-6 py-14 text-center text-sm text-[#6a7789]">{isPending ? 'Memuat barang...' : isError ? 'Barang gagal dimuat. Silakan coba lagi.' : 'Barang dari PO ini belum datang, sudah dikembalikan, atau sudah ditagih.'}</p>
    </DrawerPanel>
  )
}

function Form({ order, note, onClose, onSent }: Pick<PriceClaimFormProps, 'note' | 'onClose' | 'onSent'> & { order: PriceChoice }) {
  const { items } = order
  const [prices, setPrices] = useState(() => startPrices(items, note))
  const [proof, setProof] = useState(() => attachmentFromUrl(note?.proof_url ?? null))
  const [description, setDescription] = useState(note?.description ?? '')
  const [isChecked, setIsChecked] = useState(false)
  const send = useNoteAction(saveDebitNote, onSent)
  const total = items.reduce((sum, item) => sum + differenceOf(item, prices[item.item_id]), 0)
  const isManual = needsProof(items, prices)
  const isReady = total > 0 && !items.some((item) => isTooHigh(item, prices[item.item_id])) && (!isManual || (proof !== null && description.trim() !== ''))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setIsChecked(true)
    if (!isReady) return
    send.mutate({ id: note?.id, claim: { type: 'price', purchase_order_id: order.id, items: toPriceItems(items, prices), ...(isManual && { description: description.trim(), proof: proof?.file }) } })
  }

  return (
    <FormDrawer open onClose={onClose} title={note ? 'Ubah Harga yang Benar' : 'Salah Harga'} width={520} onSubmit={submit} submitLabel={send.isPending ? 'Mengirim...' : note ? 'Kirim Lagi' : 'Kirim Debit Note'} isSaving={send.isPending}>
      <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Debit note gagal dikirim. Silakan coba lagi.') : isChecked && total === 0 ? 'Isi harga yang benar minimal untuk 1 barang' : null} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{order.po_no}, {order.supplier_name}</p>
      {items.map((item) => (
        <PriceItemCard key={item.item_id} item={item} value={prices[item.item_id]} onChange={(price) => setPrices((current) => ({ ...current, [item.item_id]: price }))} />
      ))}
      <ClaimedTotal amount={formatRupiahWithPrefix(total)} />
      {isManual && (
        <>
          <ProofField label="Bukti harga yang benar" hint="Foto atau PDF: daftar harga, penawaran, atau chat." error={isChecked && !proof ? 'Bukti wajib diunggah, karena harganya belum ada di kesepakatan' : undefined} value={proof} onChange={setProof} />
          <LabeledField label="Penjelasan" error={isChecked && !description.trim() ? 'Penjelasan wajib diisi' : undefined}>
            <TextField value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Contoh: harga di penawaran Rp 1.000 per pcs" fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 200, 'aria-label': 'Penjelasan' } }} />
          </LabeledField>
        </>
      )}
      <ProofList items={[...(claimedItems(items, prices).length > 0 && !isManual ? ['Surat Kesepakatan Harga'] : []), 'PO dan jumlah barang yang diterima', ...(isManual ? ['Bukti harga yang benar'] : [])]} />
      <InfoNote title="Hanya barang yang diterima">Yang di-return dan yang belum datang tidak ikut ditagih. Kosongkan harga barang yang tidak salah.</InfoNote>
    </FormDrawer>
  )
}
