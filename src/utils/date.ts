/** "2026-09-12" -> "12 Sep 2026" */
export function formatShortMonthDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
