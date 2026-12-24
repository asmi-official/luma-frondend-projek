/** What a copy did in one target branch */
export type CopyToBranchResult = { company_id: string; company_name: string; copied: number; updated: number; skipped: number }

/** Products are left out of a branch that does not have their category */
export type CopyProductsResult = CopyToBranchResult & { without_category: number; missing_categories: string[] }

/** Tells which categories to copy first, or null when every product had its category */
export const describeMissingCategories = (results: CopyProductsResult[]): string | null => {
  const missing = results.filter((result) => result.without_category > 0)
  if (missing.length === 0) return null
  const places = missing.map((result) => `${result.company_name} (${result.missing_categories.join(', ')})`)
  return `Ada produk yang dilewati karena kategorinya belum ada di ${places.join('; ')}. Salin kategorinya dulu, lalu salin lagi produknya.`
}

/** e.g. "Ke 3 cabang: 12 produk baru, 5 diperbarui, 1 dilewati." */
export const summarizeCopy = (results: CopyToBranchResult[], itemLabel: string): string => {
  const total = (key: 'copied' | 'updated' | 'skipped') => results.reduce((sum, result) => sum + result[key], 0)
  const place = results.length === 1 ? results[0].company_name : `${results.length} cabang`
  const [updated, skipped] = [total('updated'), total('skipped')]
  const parts = [`${total('copied')} ${itemLabel} baru`, updated > 0 && `${updated} diperbarui`, skipped > 0 && `${skipped} dilewati`]
  return `Ke ${place}: ${parts.filter(Boolean).join(', ')}.`
}
