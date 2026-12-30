import TextField from '@mui/material/TextField'
import { Banknote, Wallet } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useSaveCreditNote, type CreditChoice, type CreditNote, type CreditType } from '../../api/creditNote'
import { useAccess } from '../../hooks/useAccess'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatMoney, formatRupiahWithPrefix } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import MoneySummary from '../global/MoneySummary'
import RupiahInput from '../global/RupiahInput'
import { CREDIT_REASONS, shortNo } from './creditNoteText'
import { cutOf, useCreditForm } from './useCreditForm'

type CreditNoteFormProps = {
  order: CreditChoice
  type: CreditType
  /** One the customer wants changed; null = a new one */
  note: CreditNote | null
  onClose: () => void
  onSaved: (note: CreditNote) => void
}

/** How much the customer gets off one order, and why. Nothing changes until the customer agrees */
export function CreditNoteForm({ order, type, note, onClose, onSaved }: CreditNoteFormProps) {
  const form = useCreditForm(order, type, note)
  const save = useSaveCreditNote()
  const { isOwner } = useAccess()
  const [isChecked, setIsChecked] = useState(false)
  const submitLabel = isOwner ? (note ? 'Kirim Lagi' : 'Kirim ke Customer') : 'Minta Izin Owner'

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setIsChecked(true)
    if (form.isReady) save.mutate({ id: note?.id, ...form.payload }, { onSuccess: onSaved })
  }

  return (
    <FormDrawer open onClose={onClose} title={CREDIT_REASONS[type].title} width={520} onSubmit={submit} submitLabel={save.isPending ? 'Mengirim...' : submitLabel} isSaving={save.isPending}>
      <FormErrorMessage message={save.isError ? getApiErrorMessage(save.error, 'Credit note gagal dikirim. Silakan coba lagi.') : isChecked ? form.problems.amount : null} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{shortNo(order.so_no)}, {order.buyer_name}</p>
      {type === 'price' ? <PriceItems order={order} form={form} /> : (
        <LabeledField label="Potongan" hint={`Paling banyak ${formatRupiahWithPrefix(form.room)}, nilai SO ini`}>
          <RupiahInput label="Potongan" value={form.typed} onChange={form.setTyped} hasError={isChecked && Boolean(form.problems.amount)} />
        </LabeledField>
      )}
      <LabeledField label="Penjelasan untuk customer" error={isChecked ? (form.problems.description ?? undefined) : undefined}>
        <TextField value={form.description} onChange={(event) => form.setDescription(event.target.value)} placeholder={type === 'price' ? 'Contoh: harga sepakat di chat 3 Jan, Rp 24.000' : type === 'cost' ? 'Contoh: ongkir ditalangi customer' : 'Contoh: potongan langganan yang dijanjikan'} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 300, 'aria-label': 'Penjelasan untuk customer' } }} />
      </LabeledField>
      {form.hasExcess && <ExcessChoice order={order} form={form} />}
      {order.remaining > 0 && form.amount > 0 && (
        <MoneySummary rows={[['Sisa tagihan', order.remaining], ['Potongan', -Math.min(form.amount, order.remaining)]]} total={['Sisa baru', Math.max(0, order.remaining - form.amount)]} />
      )}
      <InfoNote title="Belum memotong apa pun">Tagihan baru berkurang setelah customer menekan Saya Setuju. {isOwner ? 'Stok tidak berubah.' : 'Owner mengizinkan dulu sebelum terkirim.'}</InfoNote>
    </FormDrawer>
  )
}

type FormProps = { order: CreditChoice; form: ReturnType<typeof useCreditForm> }

function PriceItems({ order, form }: FormProps) {
  return (
    <>
      {order.items.map((item) => {
        const correct = form.prices[item.item_id]
        const cut = cutOf(item, correct)
        const isTooHigh = form.tooHigh.includes(item.item_id)
        return (
          <div key={item.item_id} className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
            <div className="break-words">
              <p className="text-sm font-semibold text-[#20242d]">{item.name}</p>
              <p className="text-[#6a7789]">{formatQuantity(item.quantity)} {item.unit}, harga di invoice {formatMoney(item.price)}</p>
            </div>
            <LabeledField label="Harga yang benar" isOptional error={isTooHigh ? 'Harus lebih murah dari harga di invoice' : undefined} hint={`per ${item.unit}`}>
              <RupiahInput label={`Harga ${item.name} yang benar`} value={correct} onChange={(price) => form.setPrice(item.item_id, price)} hasError={isTooHigh} />
            </LabeledField>
            {cut > 0 && (
              <p className="flex justify-between gap-4 text-[#6a7789]">
                <span>{formatQuantity(item.quantity)} x {formatMoney(item.price - correct!)}</span>
                <span className="shrink-0 font-semibold text-[#20242d]">{formatRupiahWithPrefix(cut)}</span>
              </p>
            )}
          </div>
        )
      })}
    </>
  )
}

const CHOICES = [
  { value: 'balance' as const, icon: Wallet, title: 'Simpan jadi Saldo', description: 'Memotong pesanan berikutnya' },
  { value: 'transfer' as const, icon: Banknote, title: 'Transfer ke customer', description: 'Customer mengisi rekening, kamu mengunggah bukti' },
]

function ExcessChoice({ order, form }: FormProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel>Uangnya diapakan?</FieldLabel>
      {CHOICES.map(({ value, icon: Icon, title, description }) => (
        <button key={value} type="button" role="radio" aria-checked={form.excessUse === value} onClick={() => form.setExcessUse(value)} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[13px] leading-[1.5] ${form.excessUse === value ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#ebedf1] bg-white'}`}>
          <Icon size={20} strokeWidth={1.5} className={form.excessUse === value ? 'text-[#4e5bd6]' : 'text-[#6a7789]'} />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[#20242d]">{title}</span>
            <span className="text-[#6a7789]">{description}</span>
          </span>
        </button>
      ))}
      <InfoNote title="Kenapa ditanya?">{order.remaining === 0 ? 'SO ini sudah lunas, jadi tidak ada tagihan yang bisa dipotong.' : `Sisa tagihannya ${formatRupiahWithPrefix(order.remaining)}, jadi selebihnya perlu tempat lain.`}</InfoNote>
    </div>
  )
}
