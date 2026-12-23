import { useState } from 'react'
import { useCabangs, type Cabang } from '../api/cabang'
import { useBranchStore } from '../store/branchStore'

const NO_BRANCHES: Cabang[] = []

export const branchLabel = (branch: Cabang) =>
  branch.company_cabang ? branch.company_name : `${branch.company_name} (Pusat)`

/**
 * The branch the user is working in, picked in the sidebar. /cabangs returns only the branches the user
 * may manage (all of them for the Owner), so a branch that was taken away counts as not picked.
 */
export function useActiveBranch() {
  const { data, status } = useCabangs({ sort: 'company_name', order: 'asc', limit: 100 })
  const savedId = useBranchStore((state) => state.branchId)
  const setBranchId = useBranchStore((state) => state.setBranchId)

  const branches = data?.data ?? NO_BRANCHES
  const picked = branches.find((branch) => branch.id === savedId) ?? null

  return {
    branches,
    /** For list filters: null = every branch the user may manage */
    branchId: data ? (picked?.id ?? null) : savedId,
    /** For forms: the picked branch, or the only one the user has; null when they still have to choose */
    activeBranch: picked ?? (branches.length === 1 ? branches[0] : null),
    setBranchId,
    /** Of the branch list */
    status,
  }
}

/** Page number of a list that follows the active branch: another branch starts at page 1 again */
export function useBranchPage(branchId: string | null) {
  const [state, setState] = useState({ branchId, page: 1 })
  return [
    state.branchId === branchId ? state.page : 1,
    (page: number) => setState({ branchId, page }),
  ] as const
}
