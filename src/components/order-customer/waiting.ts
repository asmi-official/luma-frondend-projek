const MINUTE_MS = 60_000

/** From here the waiting time turns red */
export const LATE_AFTER_MINUTES = 15

export const minutesSince = (iso: string, now = Date.now()) => Math.max(0, Math.floor((now - new Date(iso).getTime()) / MINUTE_MS))

/** "Baru saja", "8 menit", "2 jam 5 menit", "3 hari" */
export function waitingLabel(minutes: number) {
  if (minutes < 1) return 'Baru saja'
  if (minutes < 60) return `${minutes} menit`
  const hours = Math.floor(minutes / 60)
  if (hours >= 24) return `${Math.floor(hours / 24)} hari`
  return minutes % 60 ? `${hours} jam ${minutes % 60} menit` : `${hours} jam`
}
