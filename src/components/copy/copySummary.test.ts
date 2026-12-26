import { describe, expect, it } from 'vitest'
import { describeCounts, shortenList } from './copySummary'

const result = { company_id: 'a', company_name: 'Malang', copied: 0, updated: 0, skipped: 0 }

describe('describeCounts', () => {
  it('leaves out what did not happen', () => {
    expect(describeCounts({ ...result, copied: 3, skipped: 1200 })).toBe('3 baru · 1.200 dilewati')
    expect(describeCounts(result)).toBe('Tidak ada yang berubah')
  })
})

describe('shortenList', () => {
  it('hides the rest of a long list, but never a single item', () => {
    expect(shortenList([1, 2, 3, 4], 3)).toEqual({ shown: [1, 2, 3, 4], hidden: 0 })
    expect(shortenList([1, 2, 3, 4, 5], 3)).toEqual({ shown: [1, 2, 3], hidden: 2 })
  })
})
