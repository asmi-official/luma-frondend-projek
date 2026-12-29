/** "2026-09-12" -> "12 Sep 2026" */
export function formatShortMonthDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "2026-09-12T03:00:00Z" -> "12 Sep 2026, 10.00 WIB" */
export const formatDateTime = (iso: string) => `${new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })} WIB`
