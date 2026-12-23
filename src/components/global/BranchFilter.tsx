import { branchLabel, useActiveBranch } from '../../hooks/useActiveBranch'
import FilterDropdown from './FilterDropdown'

/**
 * Branch filter of a list. The branch is shared with the sidebar: picking one here moves the whole app to it.
 * Render it only when `branches.length > 1`, because with one branch there is nothing to choose.
 */
export default function BranchFilter() {
  const { branches, branchId, setBranchId } = useActiveBranch()

  return (
    <FilterDropdown
      allLabel="Semua Cabang"
      icon="store"
      searchPlaceholder="Cari cabang..."
      options={branches.map((branch) => ({ value: branch.id, label: branchLabel(branch) }))}
      value={branchId}
      onChange={setBranchId}
    />
  )
}
