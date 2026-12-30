import { useBusinessTypes } from '../api/businessType'
import { useActiveBranch } from './useActiveBranch'

/** Whether the picked branch supplies other businesses; with every branch open, whether any of them does */
export function useSupplyChain() {
  const { branches, activeBranch } = useActiveBranch()
  const { suppliesBulk } = useBusinessTypes()
  return (activeBranch ? [activeBranch] : branches).some(({ business_type_id }) => suppliesBulk(business_type_id))
}
