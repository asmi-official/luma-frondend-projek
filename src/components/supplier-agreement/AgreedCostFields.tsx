import TextField from '@mui/material/TextField'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'
import SegmentedChoice from '../global/SegmentedChoice'
import type { AgreementFormState } from './useAgreementForm'

/** Which cost the supplier takes on, and up to how much */
export function AgreedCostFields({ draft: { name, isLimited, max_amount }, change, errors }: AgreementFormState) {
  return (
    <>
      <LabeledField label="Biaya apa?" error={errors.name}>
        <TextField value={name} onChange={(event) => change({ name: event.target.value })} placeholder="Contoh: Ongkir ke gudang" error={Boolean(errors.name)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 100, 'aria-label': 'Biaya apa?' } }} />
      </LabeledField>
      <LabeledField label="Yang ditanggung">
        <SegmentedChoice label="Yang ditanggung" options={[{ value: 'all', label: 'Semua' }, { value: 'limited', label: 'Ada batasnya' }]} value={isLimited ? 'limited' : 'all'} onChange={(next) => change({ isLimited: next === 'limited' })} />
      </LabeledField>
      {isLimited && (
        <LabeledField label="Paling banyak" error={errors.max_amount} hint="per PO">
          <RupiahInput label="Paling banyak" value={max_amount} onChange={(next) => change({ max_amount: next })} hasError={Boolean(errors.max_amount)} />
        </LabeledField>
      )}
    </>
  )
}
