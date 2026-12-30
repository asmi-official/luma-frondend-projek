import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { Send } from 'lucide-react'
import { useState } from 'react'
import type { RepaymentMethod } from '../../api/debitNote'
import type { RepaymentOptions, SupplierDebitNote } from '../../api/supplierDebitNote'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import { formatQuantity } from '../../utils/quantity'
import { PUBLIC_INPUT, PUBLIC_PRIMARY } from '../document/documentStyle'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import CountInput from '../global/CountInput'
import DateTimeInput from '../global/DateTimeInput'
import { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'
import WarningNote from '../global/WarningNote'
import { CopyRow } from '../riwayat-transaksi/VaDetails'
import { MethodChoice } from './MethodChoice'
import { useRepaymentForm, type RepaymentFormState } from './useRepaymentForm'

type RepaymentFormProps = { note: SupplierDebitNote; options: RepaymentOptions }

/** The supplier picks how it pays the claim and sends the proof. It counts only after the other party checked it */
export function RepaymentForm({ note, options }: RepaymentFormProps) {
  const form = useRepaymentForm(note, options)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const { values, change, today, send } = form
  const { method } = values
  const isGoods = method === 'goods'
  const money = formatRupiahWithPrefix(note.remaining)

  const choices: { method: RepaymentMethod; description: string }[] = [
    ...(options.goods ? [{ method: 'goods' as const, description: `${formatQuantity(note.remaining_quantity ?? 0)} ${note.unit} ${note.goods_name}` }] : []),
    { method: 'transfer', description: money },
    ...(options.orders.length > 0 ? [{ method: 'offset' as const, description: `${money} dari PO yang belum dibayar` }] : []),
  ]

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        form.submit()
      }}
      className="flex flex-col gap-4 rounded-2xl border border-[#4e5bd6] bg-white p-4 sm:p-6"
    >
      <h2 className="text-base font-semibold text-[#20242d]">Diganti dengan apa?</h2>
      <MethodChoice options={choices} value={method} onChange={change.method} />
      {method === 'transfer' && <TransferFields form={form} note={note} bank={options.bank} />}
      {method === 'offset' && <OffsetFields form={form} note={note} orders={options.orders} />}
      {isGoods && (
        <LabeledField label="Jumlah yang dikirim">
          <CountInput label="Jumlah yang dikirim" unit={note.unit ?? ''} value={values.quantity} onChange={change.quantity} max={note.remaining_quantity ?? undefined} />
        </LabeledField>
      )}
      {method !== 'offset' && (
        <LabeledField label={isGoods ? 'Dikirim tanggal' : 'Tanggal transfer'}>
          <DateTimeInput type="date" value={values.sentOn} onChange={change.sentOn} min={isGoods ? today : undefined} max={isGoods ? undefined : today} placeholder="Pilih tanggal" formatValue={formatShortMonthDate} />
        </LabeledField>
      )}
      <LabeledField label={isGoods ? 'Surat jalan' : 'Bukti'} isOptional={isGoods} hint={isGoods ? undefined : method === 'transfer' ? 'Foto atau PDF bukti transfer.' : 'Foto atau PDF, misalnya surat potongan hutang.'}>
        <AttachmentUpload value={values.proof} onChange={change.proof} onPreview={setPreview} />
      </LabeledField>
      <LabeledField label="Nama Anda">
        <input value={values.name} onChange={(event) => change.name(event.target.value)} maxLength={100} autoComplete="name" aria-label="Nama Anda" className={`${PUBLIC_INPUT} h-12`} />
      </LabeledField>
      <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Gagal dikirim. Silakan coba lagi.') : null} />
      <button type="submit" disabled={!form.isReady || send.isPending} className={PUBLIC_PRIMARY}>
        <Send size={18} />
        {send.isPending ? 'Mengirim...' : isGoods ? 'Kirim Jawaban' : 'Kirim Bukti'}
      </button>
      <AttachmentPreviewModal attachment={preview} title="Bukti" onClose={() => setPreview(null)} />
    </form>
  )
}

type FieldsProps = { form: RepaymentFormState; note: SupplierDebitNote }

function TransferFields({ form: { values, change, isTooMuch }, note, bank }: FieldsProps & { bank: RepaymentOptions['bank'] }) {
  return (
    <>
      {bank ? (
        <div className="flex w-full flex-col divide-y divide-[#ebedf1] rounded-xl border border-[#ebedf1]">
          <div className="px-4 py-3 leading-[1.4]">
            <p className="text-sm font-semibold text-[#20242d]">{bank.name}</p>
            <p className="text-[13px] break-words text-[#6a7789]">a.n. {bank.account_name}</p>
          </div>
          <CopyRow label="Nomor rekening" value={bank.account_no} />
        </div>
      ) : (
        <WarningNote title="Nomor rekeningnya belum ada di sini">Tanyakan dulu ke {note.seller.name} sebelum transfer.</WarningNote>
      )}
      <LabeledField label="Jumlah" error={isTooMuch ? `Paling banyak ${formatRupiahWithPrefix(note.remaining)}` : undefined}>
        <RupiahInput label="Jumlah" value={values.amount} onChange={change.amount} hasError={isTooMuch} />
      </LabeledField>
    </>
  )
}

function OffsetFields({ form: { values, change, order }, note, orders }: FieldsProps & { orders: RepaymentOptions['orders'] }) {
  const rest = order ? note.remaining - order.remaining : 0
  return (
    <LabeledField
      label="Tagihan yang dipotong"
      hint={order && `Dipotong ${formatRupiahWithPrefix(Math.min(order.remaining, note.remaining))}${rest > 0 ? `. Sisa ${formatRupiahWithPrefix(rest)} diganti sesudah ini` : ''}.`}
    >
      <TextField select value={values.orderId} onChange={(event) => change.orderId(event.target.value)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { 'aria-label': 'Tagihan yang dipotong' } }}>
        {orders.map(({ id, po_no, remaining }) => (
          <MenuItem key={id} value={id}>{po_no}, sisa {formatRupiahWithPrefix(remaining)}</MenuItem>
        ))}
      </TextField>
    </LabeledField>
  )
}
