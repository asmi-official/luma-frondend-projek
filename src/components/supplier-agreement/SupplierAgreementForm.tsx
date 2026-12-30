import type { SupplierAgreement } from '../../api/supplierAgreement'
import { formatShortMonthDate } from '../../utils/date'
import { toIsoDate } from '../../utils/period'
import { ProofField } from '../claim/ProofField'
import DateTimeInput from '../global/DateTimeInput'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import { SupplierField } from '../purchase-order/SupplierField'
import { AgreedCostFields } from './AgreedCostFields'
import { AgreedPricesField } from './AgreedPricesField'
import { useAgreementForm, type AgreementFormState } from './useAgreementForm'

const TEXT = {
  price: { title: 'Kesepakatan Harga', note: 'Setelah disetujui, harganya terisi sendiri di PO. PO yang lebih mahal bisa ditagih selisihnya.' },
  cost: { title: 'Kesepakatan Biaya', note: 'Terkirim ke WhatsApp supplier, sama seperti promo dan harga.' },
}

type SupplierAgreementFormProps = {
  kind: SupplierAgreement['kind']
  branchId: string
  /** Changed before the supplier agreed; null = a new one */
  agreement: SupplierAgreement | null
  onClose: () => void
  onSaved: (agreement: SupplierAgreement) => void
}

/** A price or cost the supplier agrees to first, so a debit note later has something to point at */
export function SupplierAgreementForm({ kind, branchId, agreement, onClose, onSaved }: SupplierAgreementFormProps) {
  const { draft, change, errors, failure, submit, isSaving } = useAgreementForm(kind, branchId, agreement, onSaved)
  const { title, note } = TEXT[kind]
  const supplier = <SupplierField branchId={branchId} value={draft.supplier_id} onChange={(supplier_id) => change({ supplier_id })} error={errors.supplier_id} initial={agreement && { value: agreement.supplier_id, label: agreement.supplier_name }} />
  const period = <PeriodFields draft={draft} change={change} errors={errors} />
  const proof = <ProofField label="Bukti" isOptional hint="Boleh kosong. Misalnya daftar harga atau chat." error={errors.proof} value={draft.proof} onChange={(next) => change({ proof: next })} />

  return (
    <FormDrawer
      open
      onClose={onClose}
      title={`${agreement ? 'Ubah' : 'Buat'} ${title}`}
      width={520}
      onSubmit={(event) => {
        event.preventDefault()
        submit(false)
      }}
      submitLabel={isSaving ? 'Menyimpan...' : 'Kirim ke Supplier'}
      isSaving={isSaving}
      secondary={{ label: 'Simpan Draf', onClick: () => submit(true) }}
    >
      <FormErrorMessage message={failure} />
      {supplier}
      {kind === 'price' && period}
      {kind === 'price' && <AgreedPricesField branchId={branchId} lines={draft.lines} onChange={(lines) => change({ lines })} error={errors.prices} />}
      {kind === 'cost' && <AgreedCostFields draft={draft} change={change} errors={errors} />}
      {kind === 'cost' && period}
      {proof}
      <InfoNote title="Supplier setuju dulu">{note}</InfoNote>
    </FormDrawer>
  )
}

function PeriodFields({ draft: { starts_on, ends_on }, change, errors }: AgreementFormState) {
  const today = toIsoDate(new Date())
  return (
    <div className="grid w-full grid-cols-2 items-start gap-3">
      <LabeledField label="Mulai" error={errors.starts_on}>
        <DateTimeInput type="date" value={starts_on} onChange={(next) => change({ starts_on: next })} placeholder="Pilih tanggal" formatValue={formatShortMonthDate} hasError={Boolean(errors.starts_on)} />
      </LabeledField>
      <LabeledField label="Sampai" error={errors.ends_on}>
        <DateTimeInput type="date" value={ends_on} onChange={(next) => change({ ends_on: next })} min={starts_on > today ? starts_on : today} placeholder="Pilih tanggal" formatValue={formatShortMonthDate} hasError={Boolean(errors.ends_on)} />
      </LabeledField>
    </div>
  )
}
