import { expect, it } from 'vitest'
import { describeAmounts, everythingReceived, lostOf, receiptProblem, withReceived, type SentLine } from './handover'

const rose: SentLine = { id: 'rose', name: 'Rose', unit: 'botol', sent: 200, hasStock: true }
const oud: SentLine = { ...rose, id: 'oud', name: 'Oud', sent: 50 }

it('never lets more come back than is missing', () => {
  expect(withReceived(rose, { received: 190, returned: 10 }, 196)).toEqual({ received: 196, returned: 4 })
  expect(lostOf(rose, { received: 190, returned: 4 })).toBe(6)
})

it('refuses a receipt with nothing received, or with nothing missing', () => {
  const all = everythingReceived([rose, oud])
  expect(receiptProblem([rose, oud], all)).toContain('Ya, semua')
  expect(receiptProblem([rose, oud], { rose: { received: 0, returned: 0 }, oud: { received: 0, returned: 0 } })).toContain('batalkan DO')
  expect(receiptProblem([rose, oud], { ...all, rose: { received: 190, returned: 4 } })).toBeNull()
})

it('names only the products that have an amount', () => {
  expect(describeAmounts([rose, oud], (id) => (id === 'rose' ? 1000 : 0))).toBe('1.000 botol Rose')
})
