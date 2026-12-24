/** What a copy did in one target branch */
export type CopyToBranchResult = { company_id: string; company_name: string; copied: number; updated: number; skipped: number }

/** e.g. "Ke 3 cabang: 12 produk baru, 5 diperbarui, 1 dilewati." */
export const summarizeCopy = (results: CopyToBranchResult[], itemLabel: string): string => {
  const total = (key: 'copied' | 'updated' | 'skipped') => results.reduce((sum, result) => sum + result[key], 0)
  const place = results.length === 1 ? results[0].company_name : `${results.length} cabang`
  const [updated, skipped] = [total('updated'), total('skipped')]
  const parts = [`${total('copied')} ${itemLabel} baru`, updated > 0 && `${updated} diperbarui`, skipped > 0 && `${skipped} dilewati`]
  return `Ke ${place}: ${parts.filter(Boolean).join(', ')}.`
}
