import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { costChoicesOptions, saveDebitNote, type DebitNoteDetail } from '../../api/debitNote'
import type { SupplierAgreement } from '../../api/supplierAgreement'
import { getApiErrorMessage } from '../../lib/apiError'
import { attachmentFromUrl, type Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import { ProofField } from '../claim/ProofField'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import MoneySummary from '../global/MoneySummary'
import WarningNote from '../global/WarningNote'
import { useNoteAction } from './useNoteAction'

type CostClaimFormProps = {
  branchId: string
  /** Null = a cost nobody agreed to before */
  agreement: Pick<SupplierAgreement, 'id' | 'name' | 'max_amount'> | null
  /** A claim the supplier wants changed; null = a new one */
  note: DebitNoteDetail | null
  onClose: () => void
  onSent: (note: DebitNoteDetail) => void
}

/** Something the business paid first and the supplier takes on, taken from its expenses */
export function CostClaimForm({ branchId, agreement, note, onClose, onSent }: CostClaimFormProps) {
  const { data, isPending, isError } = useQuery({ ...costChoicesOptions({ company_id: branchId, supplier_agreement_id: agreement?.id, note_id: note?.id }), gcTime: 0 })
  const [orderId, setOrderId] = useState(note?.purchase_order?.id ?? '')
  const [expenseId, setExpenseId] = useState(note?.expense?.id ?? '')
  const [description, setDescription] = useState(note?.description ?? '')
  const [proof, setProof] = useState<Attachment | null>(() => attachmentFromUrl(note?.proof_url ?? null))
  const [isChecked, setIsChecked] = useState(false)
  const send = useNoteAction(saveDebitNote, onSent)

  const order = data?.orders.find(({ id }) => id === orderId)
  const expense = data?.expenses.find(({ id }) => id === expenseId)
  const shownProof = proof ?? attachmentFromUrl(expense?.attachment_url ?? null)
  const rest = order?.rest ?? null
  const amount = expense ? Math.min(expense.total_amount, rest ?? expense.total_amount) : 0
  const isUsedUp = rest === 0
  const isReady = Boolean(order && expense && shownProof && !isUsedUp && (agreement || description.trim()))
  const required = (value: unknown, text: string) => (isChecked && !value ? text : undefined)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setIsChecked(true)
    if (!isReady) return
    send.mutate({ id: note?.id, claim: { type: 'cost', purchase_order_id: orderId, expense_id: expenseId, supplier_agreement_id: agreement?.id, description: agreement ? undefined : description.trim(), proof: proof?.file } })
  }

  return (
    <FormDrawer open onClose={onClose} title="Biaya Pengganti" width={520} onSubmit={submit} submitLabel={send.isPending ? 'Mengirim...' : note ? 'Kirim Lagi' : 'Kirim Debit Note'} isSaving={send.isPending || !data}>
      <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Debit note gagal dikirim. Silakan coba lagi.') : isError ? 'PO dan pengeluaran gagal dimuat. Silakan coba lagi.' : null} />
      {agreement ? (
        <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{agreement.name}</p>
      ) : (
        <LabeledField label="Biaya apa?" error={required(description.trim(), 'Tulis biayanya')}>
          <TextField value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Contoh: Ongkir ke gudang" fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 100, 'aria-label': 'Biaya apa?' } }} />
        </LabeledField>
      )}
      <LabeledField label="Untuk PO" error={required(order, 'Pilih PO-nya')} hint={data?.orders.length === 0 ? 'Belum ada PO ke supplier ini.' : undefined}>
        <TextField select value={order ? orderId : ''} onChange={(event) => setOrderId(event.target.value)} disabled={isPending} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { 'aria-label': 'Untuk PO' } }}>
          {(data?.orders ?? []).map(({ id, po_no, supplier_name }) => (
            <MenuItem key={id} value={id} sx={{ fontSize: '14px' }}>{po_no}, {supplier_name}</MenuItem>
          ))}
        </TextField>
      </LabeledField>
      <LabeledField label="Ambil dari Pengeluaran" error={required(expense, 'Pilih pengeluarannya')} hint={data?.expenses.length === 0 ? 'Belum ada yang bisa ditagih. Catat dulu biayanya di menu Pengeluaran.' : undefined}>
        <TextField
          select
          value={expense ? expenseId : ''}
          onChange={(event) => {
            setExpenseId(event.target.value)
            // The proof that was stored belongs to the expense before
            setProof(proof?.file ? proof : null)
          }}
          disabled={isPending}
          fullWidth
          sx={dialogInputSx}
          slotProps={{ htmlInput: { 'aria-label': 'Ambil dari Pengeluaran' } }}
        >
          {(data?.expenses ?? []).map(({ id, name, purchase_date, total_amount }) => (
            <MenuItem key={id} value={id} sx={{ fontSize: '14px' }}>{name}, {formatShortMonthDate(purchase_date)}, {formatRupiahWithPrefix(total_amount)}</MenuItem>
          ))}
        </TextField>
      </LabeledField>
      <ProofField label="Bukti bayar" hint={expense?.attachment_url ? 'Diambil dari Pengeluaran. Bisa diganti.' : 'Foto atau PDF nota pembayarannya.'} error={required(shownProof, 'Bukti bayar wajib diunggah')} value={shownProof} onChange={setProof} />
      {isUsedUp && <WarningNote title="Batasnya sudah habis untuk PO ini">Biaya ini sudah ditagih sampai batas yang disepakati.</WarningNote>}
      {expense && !isUsedUp && <MoneySummary rows={[['Yang kamu bayar', expense.total_amount], ...(rest === null ? [] : [['Batas ditanggung', rest] as [string, number]])]} total={['Ditagih', amount]} />}
      <InfoNote title="Tidak bisa ditagih dua kali">Satu pengeluaran hanya untuk satu debit note.</InfoNote>
    </FormDrawer>
  )
}
