import { ArrowRight } from 'lucide-react'
import { formatNumber } from '../../utils/currency'
import InfoNote from './InfoNote'

export type StockChange = { name: string; from: number; to: number }

/** What a step does to the stock, per product: 450 → 150 */
export default function StockChanges({ title, changes }: { title: string; changes: StockChange[] }) {
  if (changes.length === 0) return null
  return (
    <InfoNote title={title}>
      {changes.map(({ name, from, to }) => (
        <p key={name} className="flex items-start justify-between gap-3">
          <span className="min-w-0 break-words">{name}</span>
          <span className="flex shrink-0 items-center gap-1.5">
            {formatNumber(from)}
            <ArrowRight size={14} aria-label="menjadi" />
            <b className="font-semibold">{formatNumber(to)}</b>
          </span>
        </p>
      ))}
    </InfoNote>
  )
}
