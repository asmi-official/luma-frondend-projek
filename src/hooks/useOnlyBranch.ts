import { useCabangs, type Cabang } from '../api/cabang'

/**
 * The branch when the user may manage exactly one, else null. /cabangs returns only the branches the
 * user may manage, so forms can fill in the branch instead of asking for the only possible answer.
 */
export function useOnlyBranch(): Cabang | null {
  const { data } = useCabangs({ sort: 'company_name', order: 'asc', limit: 100 })
  return data?.data.length === 1 ? data.data[0] : null
}
