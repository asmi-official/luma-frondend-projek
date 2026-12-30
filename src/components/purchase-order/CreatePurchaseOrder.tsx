import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { Controller, useForm } from 'react-hook-form'
import type { Cabang } from '../../api/cabang'
import { createPurchaseOrder, type PurchaseOrder } from '../../api/purchaseOrder'
import { applyFieldErrors } from '../../lib/apiError'
import { formatShortMonthDate } from '../../utils/date'
import { toIsoDate } from '../../utils/period'
import DateTimeInput from '../global/DateTimeInput'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import MoneySummary from '../global/MoneySummary'
import { fieldSx } from '../inventory/fieldStyles'
import { PaymentTermsField } from '../payment-terms/PaymentTermsField'
import { NEW_TERMS, termsProblem, toTermsPayload } from '../payment-terms/terms'
import { OrderLinesField } from './OrderLinesField'
import { bonusProblem, linesProblem, orderTotal, toFormField, toLinePayload, type OrderLine, type PurchaseOrderFormValues } from './purchaseOrderForm'
import { SupplierField } from './SupplierField'
import { BonusField } from './BonusField'
import { usePurchaseAction } from './usePurchaseAction'

const TERMS_WORDS = { full: 'Setelah PO terbit', deposit: 'Setelah PO terbit' }

type CreatePurchaseOrderProps = { branches: Cabang[]; activeBranchId: string | null; initialLines?: OrderLine[]; onClose: () => void; onCreated: (order: PurchaseOrder) => void }

/** An order to a supplier. It is locked once issued, so everything in it is required first */
export function CreatePurchaseOrder({ branches, activeBranchId, initialLines = [], onClose, onCreated }: CreatePurchaseOrderProps) {
  const create = usePurchaseAction(createPurchaseOrder, onCreated)
  const { control, register, handleSubmit, setValue, setError, clearErrors, watch, formState: { errors } } = useForm<PurchaseOrderFormValues>({
    defaultValues: { company_id: activeBranchId ?? '', supplier_id: '', needed_date: '', lines: initialLines, bonuses: [], discount: null, note: '', terms: NEW_TERMS },
  })
  const picked = watch('company_id')
  const [lines, bonuses, discount] = watch(['lines', 'bonuses', 'discount'])
  const subtotal = orderTotal(lines)
  const total = Math.max(0, subtotal - (discount ?? 0))
  const terms = watch('terms')
  const branch = branches.find(({ id }) => id === picked) ?? branches[0]

  // Suppliers and materials belong to one branch
  const changeBranch = (id: string) => {
    setValue('company_id', id)
    setValue('supplier_id', '')
    setValue('lines', [])
    setValue('bonuses', [])
    clearErrors()
  }

  const submit = handleSubmit(({ lines, bonuses, discount, note, terms, ...values }) => {
    const missing = bonusProblem(bonuses)
    if (missing) return setError('bonuses', { message: missing })
    if (discount && discount >= subtotal) return setError('discount', { message: 'Potongan harus lebih kecil dari harga barangnya' })
    const problem = termsProblem(terms, total)
    if (problem) return setError(problem.field, { message: problem.message })
    create.mutate(
      { ...values, ...toTermsPayload(terms, total), company_id: branch.id, note: note.trim(), items: [...lines, ...bonuses].map(toLinePayload), discount_amount: discount ?? 0 },
      {
        onError: (error) => {
          const message = applyFieldErrors(error, (name, text) => {
            const field = toFormField(name, lines.length)
            if (field) setError(field, { message: text })
            return field !== null
          })
          if (message) setError('root', { message })
        },
      },
    )
  })

  return (
    <FormDrawer
      open
      onClose={onClose}
      title="Buat Purchase Order"
      width={560}
      onSubmit={(event) => {
        clearErrors()
        void submit(event)
      }}
      submitLabel={create.isPending ? 'Menerbitkan...' : 'Terbitkan dan Kirim WA'}
      isSaving={create.isPending || !branch}
    >
      <FormErrorMessage message={errors.root?.message ?? null} />
      <Controller
        name="supplier_id"
        control={control}
        rules={{ required: 'Supplier wajib dipilih' }}
        render={({ field, fieldState }) => <SupplierField key={branch?.id} branchId={branch?.id ?? ''} value={field.value} onChange={field.onChange} error={fieldState.error?.message} />}
      />
      {branch && (
        <LabeledField label="Dikirim ke" error={errors.company_id?.message} hint={branch.address ?? 'Alamat cabang ini belum diisi. Lengkapi dulu di menu Cabang.'}>
          <TextField select value={branch.id} onChange={(event) => changeBranch(event.target.value)} disabled={branches.length === 1} fullWidth sx={fieldSx} slotProps={{ htmlInput: { 'aria-label': 'Dikirim ke' } }}>
            {branches.map(({ id, company_name }) => (
              <MenuItem key={id} value={id}>{company_name}</MenuItem>
            ))}
          </TextField>
        </LabeledField>
      )}
      <Controller
        name="needed_date"
        control={control}
        rules={{ required: 'Tanggal dibutuhkan wajib diisi' }}
        render={({ field, fieldState }) => (
          <LabeledField label="Tanggal Dibutuhkan" error={fieldState.error?.message}>
            <DateTimeInput type="date" value={field.value} onChange={field.onChange} onBlur={field.onBlur} min={toIsoDate(new Date())} placeholder="Kapan barangnya harus datang" formatValue={formatShortMonthDate} hasError={Boolean(fieldState.error)} />
          </LabeledField>
        )}
      />
      <Controller
        name="lines"
        control={control}
        rules={{ validate: (lines) => linesProblem(lines) ?? true }}
        render={({ field, fieldState }) => (
          <OrderLinesField
            branchId={branch?.id ?? ''}
            supplierId={watch('supplier_id')}
            lines={field.value}
            onChange={(lines) => {
              clearErrors('lines')
              field.onChange(lines)
            }}
            error={fieldState.error?.message}
          />
        )}
      />
      <BonusField
        branchId={branch?.id ?? ''}
        lines={lines}
        bonuses={bonuses}
        discount={discount}
        onChange={(next) => {
          clearErrors('bonuses')
          setValue('bonuses', next)
        }}
        onDiscount={(next) => {
          clearErrors('discount')
          setValue('discount', next)
        }}
        errors={{ bonuses: errors.bonuses?.message, discount: errors.discount?.message }}
      />
      {lines.length > 0 && <MoneySummary rows={discount ? [['Belanja', subtotal], ['Potongan dari supplier', -discount]] : []} total={['Total PO', total]} />}
      <PaymentTermsField
        value={terms}
        onChange={(next) => {
          clearErrors(['deposit_amount', 'tempo_days'])
          setValue('terms', next)
        }}
        total={total}
        words={TERMS_WORDS}
        errors={{ deposit_amount: errors.deposit_amount?.message, tempo_days: errors.tempo_days?.message }}
      />
      {terms.term !== 'full' && <InfoNote title="Supplier ikut menyetujui jadwalnya">Tertulis di PDF PO yang disetujui lewat link WhatsApp.</InfoNote>}
      <LabeledField label="Catatan" isOptional error={errors.note?.message}>
        <TextField {...register('note')} placeholder="Boleh kosong" multiline fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 500, 'aria-label': 'Catatan' } }} />
      </LabeledField>
      <p className="text-[13px] leading-[1.5] text-[#6a7789]">Setelah terbit, PO tidak bisa diubah. Kalau salah, batalkan dengan alasan.</p>
    </FormDrawer>
  )
}
