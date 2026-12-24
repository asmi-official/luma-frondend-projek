import { WEEK_DAYS, type MarketingSchedule } from '../../../pages/pemasaran/types'

const WIB = 'Asia/Jakarta'
export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: WIB,
  })
export const formatDayLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: WIB,
  })
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: WIB,
  })
export const dayKey = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: WIB })

/** "Sen, Rab, Jum · 10:00, 19:00" */
export function repeatSummary(schedule: MarketingSchedule) {
  const times = schedule.publish_times.join(', ')
  if (schedule.repeat_type === 'once') {
    return `${new Date(`${schedule.start_date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} · ${times}`
  }
  if (schedule.repeat_type === 'daily') return `Setiap hari · ${times}`
  const days = WEEK_DAYS.filter((day) => schedule.days_of_week.includes(day.value)).map((day) => day.short)
  return `${days.join(', ')} · ${times}`
}
