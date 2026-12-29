import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'

type RefundAmountFieldProps = { label: string; /** What the goods cost, the most that can go back */ max: number; value: number | null; onChange: (amount: number | null) => void; error?: string }

/** Damaged goods may still be worth something, so both sides can agree on less than the price */
export function RefundAmountField({ label, max, value, onChange, error }: RefundAmountFieldProps) {
  return (
    <LabeledField label={label} isOptional error={error} hint={`Kosongkan kalau seharga barangnya, ${formatRupiahWithPrefix(max)}. Isi kalau sepakat kurang dari itu.`}>
      <RupiahInput label={label} placeholder={formatNumber(max)} value={value} onChange={onChange} hasError={Boolean(error)} />
    </LabeledField>
  )
}

export const refundProblem = (amount: number | null, max: number): string | undefined => {
  if (amount === null) return undefined
  if (amount === 0) return 'Uang yang dikembalikan tidak boleh 0'
  return amount > max ? `Maksimal ${formatRupiahWithPrefix(max)}, sesuai harga barangnya` : undefined
}
