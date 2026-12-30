import type { ClaimType } from '../../api/debitNote'
import { useActiveBranch } from '../../hooks/useActiveBranch'
import BranchFilter from '../global/BranchFilter'
import FilterChips from '../global/FilterChips'
import FilterDropdown from '../global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../global/ListToolbar'

export type ClaimFilters<S extends string, T extends string = ClaimType> = { search: string; type: T | null; stage: S | null }

type ClaimToolbarProps<S extends string, T extends string> = {
  value: ClaimFilters<S, T>
  stages: { value: S; label: string }[]
  types: { value: T; label: string }[]
  placeholder: string
  onChange: (value: ClaimFilters<S, T>) => void
}

/** Search, type and status, the same above both lists. On phones the types are chips, so they stay in sight */
export function ClaimToolbar<S extends string, T extends string>({ value, stages, types, placeholder, onChange }: ClaimToolbarProps<S, T>) {
  const { branches } = useActiveBranch()
  const change = (part: Partial<ClaimFilters<S, T>>) => onChange({ ...value, ...part })
  const changeType = (type: string | null) => change({ type: type as T | null })
  return (
    <>
      <ListToolbar search={<ToolbarSearch value={value.search} onChange={(search) => change({ search })} placeholder={placeholder} />}>
        <div className="hidden items-stretch md:flex">
          <FilterDropdown allLabel="Semua tipe" options={types} value={value.type} onChange={changeType} />
        </div>
        <FilterDropdown allLabel="Semua status" options={stages} value={value.stage} onChange={(stage) => change({ stage })} />
        {branches.length > 1 && <BranchFilter />}
      </ListToolbar>
      <div className="md:hidden">
        <FilterChips options={types} value={value.type} onChange={changeType} />
      </div>
    </>
  )
}
