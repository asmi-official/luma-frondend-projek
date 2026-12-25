import AccentSummaryCard from '../../global/AccentSummaryCard'
import { formatCount } from './audienceText'
import type { AudienceTotals } from './combineAccounts'

/** Followers now, and what the account reached in the last 28 days */
export default function AudienceSummary({ totals, note }: { totals: AudienceTotals; note: string }) {
  return (
    <div className="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
      <AccentSummaryCard label="Pengikut" value={formatCount(totals.followers)} description={note} accentColor="#4e5bd6" />
      <AccentSummaryCard label="Jangkauan" value={formatCount(totals.reach)} description="Orang, 28 hari terakhir" accentColor="#149042" />
      <AccentSummaryCard label="Tayangan" value={formatCount(totals.views)} description="Kali dilihat, 28 hari" accentColor="#cb7b00" />
      <AccentSummaryCard label="Interaksi" value={formatCount(totals.interactions)} description="Suka, komentar, dll." accentColor="#c83e50" />
    </div>
  )
}
