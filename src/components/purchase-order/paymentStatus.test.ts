import { expect, it } from 'vitest'
import { proofStatusOf } from './paymentStatus'

const SENT = '2027-01-03T03:15:00Z'

it('tells the answer of the supplier apart from the automatic one', () => {
  expect(proofStatusOf({ state: 'waiting', sent_at: SENT, is_auto_confirmed: false }).label).toBe('Menunggu Supplier Cek')
  expect(proofStatusOf({ state: 'received', sent_at: SENT, is_auto_confirmed: false }).label).toBe('Diterima Supplier')
  expect(proofStatusOf({ state: 'received', sent_at: SENT, is_auto_confirmed: true }).label).toBe('Dikonfirmasi Otomatis')
  expect(proofStatusOf({ state: 'denied', sent_at: SENT, is_auto_confirmed: false }).label).toBe('Belum Diterima')
})

it('says when the proof never reached the supplier', () => {
  expect(proofStatusOf({ state: 'waiting', sent_at: null, is_auto_confirmed: false }).label).toBe('Belum Terkirim')
})
