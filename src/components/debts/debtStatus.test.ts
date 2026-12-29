import { describe, expect, it } from 'vitest'
import { debtStatusOf } from './debtStatus'

const label = (days_past: number | null, has_proof = false) => debtStatusOf({ days_past, has_proof, balance_due: 'after_delivery' })

describe('debtStatusOf', () => {
  it('counts the days before and after the due date', () => {
    expect(label(5)).toEqual({ label: 'Telat 5 Hari', tone: 'red' })
    expect(label(0)).toEqual({ label: 'Hari Ini', tone: 'amber' })
    expect(label(-3)).toEqual({ label: '3 Hari Lagi', tone: 'amber' })
    expect(label(-4)).toEqual({ label: '4 Hari Lagi', tone: 'gray' })
  })

  it('has no due date while goods are still on their way', () => {
    expect(label(null).label).toBe('Belum Dihitung')
  })

  it('asks to check a transfer proof before anything else', () => {
    expect(label(5, true).label).toBe('Bukti Perlu Dicek')
  })
})
