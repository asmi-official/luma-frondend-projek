import type { ReactNode } from 'react'
import type { BalanceDue, PaymentTerm } from '../../api/paymentTerms'
import CountInput from '../global/CountInput'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'
import SegmentedChoice from '../global/SegmentedChoice'
import { ScheduleCard } from './ScheduleCard'
import { DEFAULT_TEMPO_DAYS, depositOf, isOnCredit, percentOf, previewSchedule, type TermsDraft, type TermsField, type TermsWords } from './terms'

const TERMS: { value: PaymentTerm; label: string }[] = [
  { value: 'full', label: 'Lunas' },
  { value: 'deposit', label: 'DP' },
  { value: 'tempo', label: 'Tempo' },
]
const BALANCE: { value: BalanceDue; label: string }[] = [
  { value: 'before_shipping', label: 'Sebelum dikirim' },
  { value: 'after_delivery', label: 'Setelah diterima' },
]

type PaymentTermsFieldProps = {
  value: TermsDraft
  onChange: (draft: TermsDraft) => void
  total: number
  words: TermsWords
  errors: Partial<Record<TermsField, string>>
  /** More questions about a deposit, above the schedule */
  children?: ReactNode
}

/** Lunas, DP or Tempo, with the schedule it leads to */
export function PaymentTermsField({ value, onChange, total, words, errors, children }: PaymentTermsFieldProps) {
  const change = (fields: Partial<TermsDraft>) => onChange({ ...value, ...fields })
  return (
    <>
      <LabeledField label="Cara Bayar">
        <SegmentedChoice label="Cara Bayar" options={TERMS} value={value.term} onChange={(term) => change({ term })} />
      </LabeledField>
      {value.term === 'deposit' && (
        <>
          <div className="flex w-full flex-col gap-2">
            <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3">
              <LabeledField label="DP">
                <CountInput label="DP dalam persen" unit="%" max={99} value={percentOf(value, total)} onChange={(percent) => change({ deposit: { percent } })} hasError={Boolean(errors.deposit_amount)} />
              </LabeledField>
              <LabeledField label="Nominal">
                <RupiahInput label="Nominal DP" placeholder="0" value={depositOf(value, total) || null} onChange={(amount) => change({ deposit: { amount: amount ?? 0 } })} hasError={Boolean(errors.deposit_amount)} />
              </LabeledField>
            </div>
            {errors.deposit_amount && <p role="alert" className="text-xs text-[#d32f2f]">{errors.deposit_amount}</p>}
          </div>
          <LabeledField label="Sisanya dibayar">
            <SegmentedChoice label="Sisanya dibayar" options={BALANCE} value={value.balanceDue} onChange={(balanceDue) => change({ balanceDue })} />
          </LabeledField>
        </>
      )}
      {isOnCredit(value) && (
        <LabeledField label="Jatuh tempo" error={errors.tempo_days}>
          <CountInput label="Jatuh tempo" unit="hari setelah diterima" max={365} value={value.tempoDays ?? DEFAULT_TEMPO_DAYS} onChange={(tempoDays) => change({ tempoDays })} hasError={Boolean(errors.tempo_days)} />
        </LabeledField>
      )}
      {value.term === 'deposit' && children}
      {total > 0 && <ScheduleCard schedule={previewSchedule(value, total, words)} />}
    </>
  )
}
