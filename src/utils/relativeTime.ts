const MS_PER_DAY = 24 * 60 * 60 * 1000

/** "2 menit lalu", "3 jam lalu", "Hari ini, 09:12", "Kemarin, 17:05" or "30 Sep 2026" */
export function formatLastUpdated(isoDateTime: string) {
  const updatedAt = new Date(isoDateTime)
  const now = new Date()

  const minutes = Math.floor((now.getTime() - updatedAt.getTime()) / 60_000)
  if (minutes < 1) return 'Baru saja'
  if (minutes < 60) return `${minutes} menit lalu`

  const hours = Math.floor(minutes / 60)
  if (hours < 4) return `${hours} jam lalu`

  const time = updatedAt
    .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
    .replace('.', ':')
  const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  const daysAgo = Math.round((startOfDay(now) - startOfDay(updatedAt)) / MS_PER_DAY)

  if (daysAgo === 0) return `Hari ini, ${time}`
  if (daysAgo === 1) return `Kemarin, ${time}`
  return updatedAt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
