import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import SegmentedChoice from '../global/SegmentedChoice'
import { PaymentTermsField } from '../payment-terms/PaymentTermsField'
import { CreditCheck } from './CreditCheck'
import type { OrderTerms } from './useOrderTerms'

const WORDS = { full: 'Sebelum pesanan dikerjakan', deposit: 'Sekarang' }

const FORFEIT = [
  { value: 'back', label: 'DP kembali' },
  { value: 'kept', label: 'DP hangus' },
]

/** How the customer pays, and whether they may owe that much */
export function OrderTermsField({ terms, total, customer }: { terms: OrderTerms; total: number; customer: { phone: string; name: string } }) {
  const { draft, change, errors, credit, debt } = terms
  return (
    <>
      <PaymentTermsField value={draft} onChange={change} total={total} words={WORDS} errors={errors}>
        <LabeledField label="Kalau customer batal" hint="Kalau Anda yang membatalkan, DP selalu kembali penuh.">
          <SegmentedChoice label="Kalau customer batal" options={FORFEIT} value={draft.isRefundable ? 'back' : 'kept'} onChange={(value) => change({ ...draft, isRefundable: value === 'back' })} />
        </LabeledField>
      </PaymentTermsField>
      {credit && total > 0 && <CreditCheck customer={customer} credit={credit} debt={debt} />}
      {draft.term !== 'full' && <InfoNote>Customer menyetujui jadwal ini dulu lewat link di WhatsApp. Sesudah itu baru bisa dikerjakan.</InfoNote>}
    </>
  )
}
