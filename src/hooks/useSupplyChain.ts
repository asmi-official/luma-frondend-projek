import { useBusinessTypes } from '../api/businessType'
import { useActiveBranch } from './useActiveBranch'

/**
 * Whether the picked branch supplies other businesses, so it has Sales Orders and what follows from them; with every
 * branch open, whether any of them does. Buying from suppliers is for every branch. Null while loading.
 */
export function useSupplyChain(): boolean | null {
  const { branches, activeBranch, status } = useActiveBranch()
  const { suppliesBulk, isLoading } = useBusinessTypes()
  if (isLoading || status === 'pending') return null
  return (activeBranch ? [activeBranch] : branches).some(({ business_type_id }) => suppliesBulk(business_type_id))
}
