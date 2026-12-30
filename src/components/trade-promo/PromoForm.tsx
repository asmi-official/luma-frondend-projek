import TextField from '@mui/material/TextField'
import type { TradePromo, TradePromoDetail } from '../../api/tradePromo'
import { useAccess } from '../../hooks/useAccess'
import { formatShortMonthDate } from '../../utils/date'
import { toIsoDate } from '../../utils/period'
import CountInput from '../global/CountInput'
import DateTimeInput from '../global/DateTimeInput'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'
import SegmentedChoice from '../global/SegmentedChoice'
import { SupplierField } from '../purchase-order/SupplierField'
import { PromoBenefitFields } from './PromoBenefitFields'
import { PromoCustomersField } from './PromoCustomersField'
import { usePromoForm, type PromoFormState } from './usePromoForm'

type PromoFormProps = {
  branchId: string
  /** Changed before it became official; null = a new one */
  promo: TradePromo | null
  onClose: () => void
  onSaved: (promo: TradePromoDetail) => void
}

/** A promo for Sales Orders. One a supplier pays for goes to that supplier to agree with first */
export function PromoForm({ branchId, promo, onClose, onSaved }: PromoFormProps) {
  const { draft, change, errors, failure, submit, isSaving } = usePromoForm(branchId, promo, onSaved)
  const { isOwner } = useAccess()
  const isSupplier = draft.funded_by === 'supplier'
  const label = isSupplier ? 'Terbitkan ke Supplier' : isOwner ? 'Aktifkan Promo' : 'Minta Izin Owner'

  return (
    <FormDrawer
      open
      onClose={onClose}
      title={promo ? 'Ubah Promo & Bonus' : 'Terbitkan Promo & Bonus'}
      width={520}
      onSubmit={(event) => {
        event.preventDefault()
        submit(false)
      }}
      submitLabel={isSaving ? 'Menyimpan...' : label}
      isSaving={isSaving}
      secondary={{ label: 'Simpan Draf', onClick: () => submit(true) }}
    >
      <FormErrorMessage message={failure} />
      <LabeledField label="Nama promo" error={errors.name}>
        <TextField value={draft.name} onChange={(event) => change({ name: event.target.value })} placeholder="Contoh: Promo Rose Januari" error={Boolean(errors.name)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 100, 'aria-label': 'Nama promo' } }} />
      </LabeledField>
      <LabeledField label="Siapa yang menanggung?">
        <SegmentedChoice label="Siapa yang menanggung?" options={[{ value: 'supplier', label: 'Supplier' }, { value: 'self', label: 'Kita sendiri' }]} value={draft.funded_by} onChange={(funded_by) => change({ funded_by })} />
      </LabeledField>
      {isSupplier && <SupplierField branchId={branchId} value={draft.supplier_id} onChange={(supplier_id) => change({ supplier_id })} error={errors.supplier_id} initial={promo?.supplier_id ? { value: promo.supplier_id, label: promo.supplier_name! } : null} />}
      <PromoBenefitFields draft={draft} change={change} errors={errors} branchId={branchId} />
      <PromoLimitFields draft={draft} change={change} errors={errors} />
      <PromoCustomersField value={draft.customers} onChange={(customers) => change({ customers })} error={errors.customers} />
      <InfoNote title={isSupplier ? 'Bisa dipakai setelah supplier setuju' : isOwner ? 'Langsung bisa dipakai' : 'Bisa dipakai setelah Owner mengizinkan'}>
        {isSupplier ? 'Surat Promo dikirim ke WhatsApp supplier. Setelah disetujui, isinya terkunci.' : 'Potongannya mengurangi untungmu dan tidak bisa diklaim ke supplier.'}
      </InfoNote>
    </FormDrawer>
  )
}

/** When it runs, how much it may cost, and until when it can be claimed */
function PromoLimitFields({ draft, change, errors }: PromoFormState) {
  const { funded_by, form, free_product, budget, max_per_customer, starts_on, ends_on, claim_until } = draft
  const today = toIsoDate(new Date())
  const hint = funded_by === 'supplier' ? 'Kosongkan kalau supplier tidak membatasi' : 'Kosongkan kalau tidak dibatasi'
  const renderDay = (field: 'starts_on' | 'ends_on' | 'claim_until', label: string, value: string, min?: string) => (
    <LabeledField label={label} error={errors[field]}>
      <DateTimeInput type="date" value={value} onChange={(next) => change({ [field]: next })} min={min} placeholder="Pilih tanggal" formatValue={formatShortMonthDate} hasError={Boolean(errors[field])} />
    </LabeledField>
  )
  const renderLimit = (field: 'budget' | 'max_per_customer', label: string, value: number, hint: string) => (
    <LabeledField label={label} isOptional error={errors[field]} hint={hint}>
      {form === 'goods' ? (
        <CountInput label={label} unit={free_product?.unit ?? 'barang'} value={value} onChange={(next) => change({ [field]: next })} hasError={Boolean(errors[field])} />
      ) : (
        <RupiahInput label={label} value={value || null} onChange={(next) => change({ [field]: next ?? 0 })} hasError={Boolean(errors[field])} />
      )}
    </LabeledField>
  )
  return (
    <>
      <div className="grid w-full grid-cols-2 items-start gap-3">
        {renderDay('starts_on', 'Mulai', starts_on)}
        {renderDay('ends_on', 'Sampai', ends_on, starts_on > today ? starts_on : today)}
      </div>
      {renderLimit('budget', form === 'goods' ? 'Limit barang gratis' : 'Limit uang', budget, hint)}
      {renderLimit('max_per_customer', 'Maksimal per customer', max_per_customer, 'Supaya satu customer tidak memborong semua jatahnya')}
      {funded_by === 'supplier' && renderDay('claim_until', 'Paling lambat diklaim', claim_until, ends_on || today)}
    </>
  )
}
