import type { QueryKey, UseQueryOptions } from '@tanstack/react-query'
import { ReceiptText } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { ClaimType } from '../../api/debitNote'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'
import EmptyState from '../global/EmptyState'
import Pagination from '../global/Pagination'
import { CLAIM_TYPES } from './claimType'
import { ClaimToolbar, type ClaimFilters } from './ClaimToolbar'

type Page<T> = { data: T[]; meta: { page: number; limit: number; total: number; total_pages: number } }
type Query<S, Y> = { stage?: S; type?: Y; search?: string; company_id?: string; page: number; limit: number }

type ClaimPanelProps<T extends { id: string }, S extends string, K extends QueryKey, Y extends string> = {
  /** What one row is called, e.g. "debit note" */
  itemLabel: string
  stages: { value: S; label: string }[]
  /** Debit notes and agreements share the claim types; credit notes have their own */
  types?: { value: Y; label: string }[]
  placeholder?: string
  options: (query: Query<S, Y>) => UseQueryOptions<Page<T>, Error, Page<T>, K>
  empty: { title: string; description: string }
  children: (rows: T[], message: ReactNode) => ReactNode
}

/** One tab of the menu: the filters, the list and its pages work the same for debit notes and agreements */
export function ClaimPanel<T extends { id: string }, S extends string, K extends QueryKey, Y extends string = ClaimType>({ itemLabel, stages, types = CLAIM_TYPES as { value: Y; label: string }[], placeholder = 'Cari nomor, supplier, atau PO...', options, empty, children }: ClaimPanelProps<T, S, K, Y>) {
  const limit = usePageSize()
  const { branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [filters, setFilters] = useState<ClaimFilters<S, Y>>({ search: '', type: null, stage: null })
  const keyword = useDebouncedValue(filters.search.trim())
  const { type, stage } = filters
  const { data, isLoading, isError, more } = usePagedQuery((page) => options({ stage: stage ?? undefined, type: type ?? undefined, search: keyword || undefined, company_id: branchId ?? undefined, page, limit }), page)
  const rows = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = rows.length === 0 ? 0 : (currentPage - 1) * limit + 1

  let message: ReactNode = null
  if (isLoading) message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat {itemLabel}...</p>
  else if (isError) message = <p className="py-14 text-center text-sm text-[#d1293d]">Daftar {itemLabel} gagal dimuat. Silakan coba lagi.</p>
  else if (rows.length === 0) message = keyword || type || stage ? <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada {itemLabel} yang cocok</p> : <EmptyState icon={<ReceiptText size={24} />} {...empty} />

  return (
    <>
      <ClaimToolbar
        value={filters}
        stages={stages}
        types={types}
        placeholder={placeholder}
        onChange={(next) => {
          setFilters(next)
          setPage(1)
        }}
      />
      {children(rows, message)}
      <Pagination
        page={currentPage}
        totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
        onChange={setPage}
        rangeStart={rangeStart}
        rangeEnd={rangeStart === 0 ? 0 : rangeStart + rows.length - 1}
        totalItems={data?.meta.total ?? 0}
        itemLabel={itemLabel}
        more={more}
      />
    </>
  )
}
