import type { ClaimType } from '../../api/debitNote'
import { useActiveBranch } from '../../hooks/useActiveBranch'
import BranchFilter from '../global/BranchFilter'
import FilterChips from '../global/FilterChips'
import FilterDropdown from '../global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../global/ListToolbar'
import { CLAIM_TYPES } from './claimType'

export type ClaimFilters<S extends string> = { search: string; type: ClaimType | null; stage: S | null }

type ClaimToolbarProps<S extends string> = {
  value: ClaimFilters<S>
  stages: { value: S; label: string }[]
  onChange: (value: ClaimFilters<S>) => void
}

/** Search, type and status, the same above both lists. On phones the types are chips, so they stay in sight */
export function ClaimToolbar<S extends string>({ value, stages, onChange }: ClaimToolbarProps<S>) {
  const { branches } = useActiveBranch()
  const change = (part: Partial<ClaimFilters<S>>) => onChange({ ...value, ...part })
  const changeType = (type: string | null) => change({ type: type as ClaimType | null })
  return (
    <>
      <ListToolbar search={<ToolbarSearch value={value.search} onChange={(search) => change({ search })} placeholder="Cari nomor, supplier, atau PO..." />}>
        <div className="hidden items-stretch md:flex">
          <FilterDropdown allLabel="Semua tipe" options={CLAIM_TYPES} value={value.type} onChange={changeType} />
        </div>
        <FilterDropdown allLabel="Semua status" options={stages} value={value.stage} onChange={(stage) => change({ stage })} />
        {branches.length > 1 && <BranchFilter />}
      </ListToolbar>
      <div className="md:hidden">
        <FilterChips options={CLAIM_TYPES} value={value.type} onChange={changeType} />
      </div>
    </>
  )
}
