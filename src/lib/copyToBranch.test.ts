import { describe, expect, it } from 'vitest'
import { findIncompleteCopies, summarizeCopy, type CopyProductsResult } from './copyToBranch'

const result = (company_name: string, without_category: number): CopyProductsResult => ({
  company_id: company_name,
  company_name,
  copied: 2,
  updated: 0,
  skipped: without_category,
  without_category,
  missing_categories: without_category ? [{ name: 'Mie', products: without_category }] : [],
})

describe('findIncompleteCopies', () => {
  it('gives null when every product had its category', () => {
    expect(findIncompleteCopies([result('Malang', 0)])).toBeNull()
  })

  it('keeps only the branches that miss a category', () => {
    const incomplete = findIncompleteCopies([result('Malang', 3), result('Surabaya', 0)])
    expect(incomplete?.map((row) => row.company_name)).toEqual(['Malang'])
  })
})

describe('summarizeCopy', () => {
  it('adds up every branch and leaves out what did not happen', () => {
    expect(summarizeCopy([result('Malang', 3), result('Surabaya', 0)], 'produk')).toBe('Ke 2 cabang: 4 produk baru, 3 dilewati.')
  })
})
