import { describe, expect, it } from 'vitest'
import { describeMissingCategories, type CopyProductsResult } from './copyToBranch'

const result = (company_name: string, missing_categories: string[]): CopyProductsResult => ({
  company_id: company_name,
  company_name,
  copied: 1,
  updated: 0,
  skipped: missing_categories.length,
  without_category: missing_categories.length,
  missing_categories,
})

describe('describeMissingCategories', () => {
  it('says nothing when every product had its category', () => {
    expect(describeMissingCategories([result('Malang', [])])).toBeNull()
  })

  it('names only the branches that miss a category', () => {
    const message = describeMissingCategories([result('Malang', ['Mie', 'Minuman']), result('Surabaya', []), result('Sidoarjo', ['Mie'])])
    expect(message).toContain('Malang (Mie, Minuman); Sidoarjo (Mie)')
    expect(message).not.toContain('Surabaya')
  })
})
