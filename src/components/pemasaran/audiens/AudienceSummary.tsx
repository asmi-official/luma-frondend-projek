import AccentSummaryCard from '../../global/AccentSummaryCard'
import type { AudienceAccount } from '../../../pages/pemasaran/types'
import { formatCount } from './audienceText'

const formatDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

function followersNote({ followers_change: change, followers_since: since }: AudienceAccount) {
  if (change === null || since === null) return 'Saat ini'
  return `${change > 0 ? '+' : ''}${formatCount(change)} sejak ${formatDate(since)}`
}

/** Followers now, and what the account reached in the last 28 days */
export default function AudienceSummary({ account }: { account: AudienceAccount }) {
  return (
    <div className="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
      <AccentSummaryCard label="Pengikut" value={formatCount(account.followers)} description={followersNote(account)} accentColor="#4e5bd6" />
      <AccentSummaryCard label="Jangkauan" value={formatCount(account.reach)} description="Orang, 28 hari terakhir" accentColor="#149042" />
      <AccentSummaryCard label="Tayangan" value={formatCount(account.views)} description="Kali dilihat, 28 hari" accentColor="#cb7b00" />
      <AccentSummaryCard label="Interaksi" value={formatCount(account.interactions)} description="Suka, komentar, dll." accentColor="#c83e50" />
    </div>
  )
}
