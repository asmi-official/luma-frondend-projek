import type { CopyResult } from '../../api/copyJob'

const COUNTS = [
  { key: 'copied' as const, label: 'baru' },
  { key: 'updated' as const, label: 'diperbarui' },
  { key: 'skipped' as const, label: 'dilewati' },
]

/** "3 baru · 12 dilewati": only what happened, so the line stays short */
export function describeCounts(result: CopyResult): string {
  const parts = COUNTS.filter(({ key }) => result[key] > 0).map(({ key, label }) => `${result[key].toLocaleString('id-ID')} ${label}`)
  return parts.join(' · ') || 'Tidak ada yang berubah'
}

/** The first names, and how many are left out. One name too many is shown, because "+1 lainnya" is no shorter. */
export function shortenList<T>(items: T[], max: number): { shown: T[]; hidden: number } {
  return items.length <= max + 1 ? { shown: items, hidden: 0 } : { shown: items.slice(0, max), hidden: items.length - max }
}
