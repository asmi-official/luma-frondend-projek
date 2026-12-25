import type { AudienceAccount, AudienceDimension, AudienceShare, PostInsights } from '../../../pages/pemasaran/types'

export const MIN_FOLLOWERS = 100

/** "1.234", or a dash when the platform gave no number */
export const formatCount = (value: number | null | undefined) => (value == null ? '-' : value.toLocaleString('id-ID'))

export const DIMENSIONS: { key: AudienceDimension; title: string; icon: string }[] = [
  { key: 'age', title: 'Umur', icon: 'cake' },
  { key: 'gender', title: 'Gender', icon: 'users' },
  { key: 'city', title: 'Kota', icon: 'map-pin' },
  { key: 'country', title: 'Negara', icon: 'globe' },
]

const GENDERS: Record<string, string> = { F: 'Perempuan', M: 'Laki-laki', U: 'Tidak disebutkan' }
const countryNames = new Intl.DisplayNames(['id'], { type: 'region' })

export function shareLabel(dimension: AudienceDimension, label: string) {
  if (dimension === 'gender') return GENDERS[label] ?? label
  if (dimension === 'age') return `${label} tahun`
  // the platform gives countries as two-letter codes
  if (dimension === 'country' && /^[A-Z]{2}$/.test(label)) return countryNames.of(label) ?? label
  return label
}

const MAX_ROWS = 6

/** Ages from young to old (they are an order, not a ranking); the rest keeps the largest first */
export function visibleShares(dimension: AudienceDimension, shares: AudienceShare[]) {
  return dimension === 'age' ? [...shares].sort((a, b) => a.label.localeCompare(b.label, 'id', { numeric: true })) : shares.slice(0, MAX_ROWS)
}

export const platformName = (account: Pick<AudienceAccount, 'platform'>) => account.platform?.value_param ?? 'platform ini'

export const isFacebook = (account: Pick<AudienceAccount, 'platform'>) => platformName(account).toLowerCase() === 'facebook'

export const POST_METRICS: { key: keyof PostInsights; label: string }[] = [
  { key: 'reach', label: 'Jangkauan' },
  { key: 'views', label: 'Tayangan' },
  { key: 'likes', label: 'Suka' },
  { key: 'comments', label: 'Komentar' },
  { key: 'shares', label: 'Dibagikan' },
]

const formatDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

/** How the followers of one account changed */
export function followersNote({ followers_change: change, followers_since: since }: AudienceAccount) {
  if (change === null || since === null) return 'Saat ini'
  return `${change > 0 ? '+' : ''}${formatCount(change)} sejak ${formatDate(since)}`
}
