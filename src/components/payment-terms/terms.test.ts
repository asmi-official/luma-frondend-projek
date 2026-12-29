import { expect, it } from 'vitest'
import { depositOf, describeTerms, NEW_TERMS, percentOf, previewSchedule, termsProblem, toDraft, toTermsPayload, type TermsDraft } from './terms'

const TOTAL = 11_700_000
const words = { full: 'Di muka', deposit: 'Sekarang' }
const deposit: TermsDraft = { ...NEW_TERMS, term: 'deposit' }

it('keeps a deposit in percent in step with the total, and a typed amount as it is', () => {
  expect(depositOf(deposit, TOTAL)).toBe(3_510_000)
  expect(depositOf(deposit, 1_000_000)).toBe(300_000)
  const typed = { deposit: { amount: 5_000_000 } }
  expect(depositOf(typed, 20_000_000)).toBe(5_000_000)
  expect(percentOf(typed, 20_000_000)).toBe(25)
  expect(percentOf(typed, 0)).toBe(0)
})

it('sends only what belongs to the chosen terms', () => {
  expect(toTermsPayload(NEW_TERMS, TOTAL)).toEqual({ payment_term: 'full' })
  expect(toTermsPayload({ ...deposit, tempoDays: 14 }, TOTAL)).toEqual({ payment_term: 'deposit', deposit_amount: 3_510_000, balance_due: 'after_delivery', tempo_days: 14 })
  expect(toTermsPayload({ ...deposit, balanceDue: 'before_shipping' }, TOTAL)).toEqual({ payment_term: 'deposit', deposit_amount: 3_510_000, balance_due: 'before_shipping' })
  expect(toTermsPayload({ ...NEW_TERMS, term: 'tempo' }, TOTAL)).toEqual({ payment_term: 'tempo', tempo_days: 30 })
})

it('finds a deposit or a number of days that can not be', () => {
  expect(termsProblem(NEW_TERMS, TOTAL)).toBeNull()
  expect(termsProblem({ ...deposit, deposit: { amount: 0 } }, TOTAL)?.field).toBe('deposit_amount')
  expect(termsProblem({ ...deposit, deposit: { percent: 100 } }, TOTAL)?.field).toBe('deposit_amount')
  expect(termsProblem({ ...NEW_TERMS, term: 'tempo', tempoDays: 0 }, TOTAL)?.field).toBe('tempo_days')
  expect(termsProblem({ ...deposit, balanceDue: 'before_shipping', tempoDays: 0 }, TOTAL)).toBeNull()
})

it('shows the schedule that adds up to the total', () => {
  expect(previewSchedule(deposit, TOTAL, words)).toEqual([
    { label: 'DP', amount: 3_510_000, due_date: null, due_note: 'Sekarang' },
    { label: 'Pelunasan', amount: 8_190_000, due_date: null, due_note: '30 hari setelah semua barang diterima' },
  ])
})

it('opens saved terms for a change, and names them', () => {
  const saved = { payment_term: 'deposit' as const, deposit_amount: '3510000.00', balance_due: 'after_delivery' as const, tempo_days: 14, due_date: null }
  expect(toTermsPayload(toDraft(saved, true), TOTAL)).toEqual({ payment_term: 'deposit', deposit_amount: 3_510_000, balance_due: 'after_delivery', tempo_days: 14 })
  expect(describeTerms(saved).replace(/\s/g, ' ')).toBe('DP Rp 3.510.000, sisanya tempo 14 hari')
})
