import type { CreditType } from '../../api/creditNote'
import { creditTypeLabel } from './creditNoteText'

const COLORS: Record<CreditType, string> = {
  price: 'border-[#bfe3e8] bg-[#e8f6f8] text-[#1d7f8c]',
  discount: 'border-[#cfd4fb] bg-[#eef0ff] text-[#4e5bd6]',
  cost: 'border-[#f1d8c5] bg-[#fff4e8] text-[#b97855]',
}

/** Squarer than a StatusPill, the same as the type of a debit note */
export const CreditTypePill = ({ type }: { type: CreditType }) => (
  <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs leading-[1.4] font-medium whitespace-nowrap ${COLORS[type]}`}>{creditTypeLabel(type)}</span>
)
