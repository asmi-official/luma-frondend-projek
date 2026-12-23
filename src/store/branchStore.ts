import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type BranchState = {
  /** Company id from /cabangs; null = every branch the user may manage */
  branchId: string | null
  setBranchId: (branchId: string | null) => void
}

/**
 * The branch picked in the sidebar, remembered on this device. Read it through useActiveBranch, which
 * ignores a branch the user may no longer open.
 */
export const useBranchStore = create<BranchState>()(
  persist(
    (set) => ({
      branchId: null,
      setBranchId: (branchId) => set({ branchId }),
    }),
    { name: 'active_branch' },
  ),
)
