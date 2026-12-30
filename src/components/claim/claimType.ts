import type { ClaimType } from '../../api/debitNote'

export const CLAIM_TYPES: { value: ClaimType; label: string }[] = [
  { value: 'promo', label: 'Promo' },
  { value: 'bonus', label: 'Bonus' },
  { value: 'price', label: 'Harga' },
  { value: 'cost', label: 'Biaya' },
]

export const claimTypeLabel = (type: ClaimType) => CLAIM_TYPES.find(({ value }) => value === type)!.label
