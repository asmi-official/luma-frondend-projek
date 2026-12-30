import type { ClaimType } from '../../api/debitNote'
import { claimTypeLabel } from './claimType'

const COLORS: Record<ClaimType, string> = {
  promo: 'border-[#cfd4fb] bg-[#eef0ff] text-[#4e5bd6]',
  bonus: 'border-[#ddd2ff] bg-[#f4f0ff] text-[#8066b5]',
  price: 'border-[#bfe3e8] bg-[#e8f6f8] text-[#1d7f8c]',
  cost: 'border-[#f1d8c5] bg-[#fff4e8] text-[#b97855]',
}

/** Squarer than a StatusPill, so the type and the status next to it are not mixed up */
export const ClaimTypePill = ({ type }: { type: ClaimType }) => (
  <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs leading-[1.4] font-medium whitespace-nowrap ${COLORS[type]}`}>{claimTypeLabel(type)}</span>
)
