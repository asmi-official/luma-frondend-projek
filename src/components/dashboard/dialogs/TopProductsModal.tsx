import { ChevronDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DUMMY_PRODUCT_SALES } from '../../../pages/dashboard/dummyDetails'
import type { ProductCategory, ProductSales } from '../../../pages/dashboard/types'
import { formatRupiah } from '../../../utils/currency'
import DialogPanel from '../../global/DialogPanel'
import FilterDropdown from '../../global/FilterDropdown'
import { ToolbarSearch } from '../../global/ListToolbar'
import Pagination from '../../global/Pagination'
import { TrendIndicator } from '../TrendIndicator'
import { Pill } from './dialogParts'
import { useIsMobile } from '../../../hooks/useIsMobile'
import { usePageSize } from '../../../hooks/usePageSize'


type SortKey = 'rank' | 'soldCount' | 'revenue' | 'changePercent'

/** Products ranked by revenue; the rank stays the same whatever the sort or filter */
const RANKED = [...DUMMY_PRODUCT_SALES]
  .sort((a, b) => b.revenue - a.revenue)
  .map((product, i) => ({ ...product, rank: i + 1 }))

export type RankedProduct = ProductSales & { rank: number }

const CATEGORY_OPTIONS: { value: ProductCategory; label: string }[] = [
  { value: 'Minuman', label: 'Minuman' },
  { value: 'Makanan', label: 'Makanan' },
]

type TopProductsModalProps = {
  open: boolean
  onClose: () => void
  /** e.g. "Hari ini", "7 hari terakhir" */
  periodLabel: string
  onSelect: (product: RankedProduct) => void
}

function SortHeader({
  label,
  sortKey,
  sort,
  onSort,
  align = 'end',
}: {
  label: string
  sortKey: SortKey
  sort: { key: SortKey; desc: boolean }
  onSort: (key: SortKey) => void
  align?: 'start' | 'end'
}) {
  const isActive = sort.key === sortKey
  return (
    <button
      type="button"
      onClick={() => onSort(sortKey)}
      className={`flex items-center gap-1 ${align === 'end' ? 'justify-end' : ''} ${isActive ? 'text-[#4e5bd6]' : 'hover:text-[#6a7789]'}`}
      aria-label={`Urutkan berdasarkan ${label}`}
    >
      {label}
      <ChevronDown size={16} className={isActive && !sort.desc ? 'rotate-180' : ''} />
    </button>
  )
}

const ROW_GRID = 
  'grid grid-cols-[minmax(0,1fr)_64px_104px] items-center gap-x-3 sm:grid-cols-[minmax(160px,1fr)_96px_72px_88px_120px_80px]'

/** "Produk / Layanan Terlaris" — every product with search, category filter, sorting and pages */
export function TopProductsModal({ open, onClose, periodLabel, onSelect }: TopProductsModalProps) {
  const pageSize = usePageSize()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<ProductCategory | null>(null)
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: 'rank', desc: false })
  const [page, setPage] = useState(1)

  const rows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const filtered = RANKED.filter(
      (product) => (!category || product.category === category) && (!keyword || product.name.toLowerCase().includes(keyword)),
    )
    return filtered.sort((a, b) => (a[sort.key] - b[sort.key]) * (sort.desc ? -1 : 1))
  }, [search, category, sort])

  const isMobile = useIsMobile()
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = rows.slice(isMobile ? 0 : (currentPage - 1) * pageSize, currentPage * pageSize)

  // Rank sorts ascending first; the figures sort biggest first
  const toggleSort = (key: SortKey) => {
    setSort((current) => (current.key === key ? { key, desc: !current.desc } : { key, desc: key !== 'rank' }))
    setPage(1)
  }

  const pagination = (
    <Pagination
      page={currentPage}
      totalPages={totalPages}
      onChange={setPage}
      rangeStart={rows.length ? (currentPage - 1) * pageSize + 1 : 0}
      rangeEnd={Math.min(currentPage * pageSize, rows.length)}
      totalItems={rows.length}
      itemLabel="produk"
    />
  )

  return (
    <DialogPanel
      open={open}
      onClose={onClose}
      width={860}
      title="Produk / Layanan Terlaris"
      subtitle={periodLabel}
      toolbar={
        <div className="flex items-stretch gap-3">
          <ToolbarSearch
            size="compact"
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            placeholder="Cari produk..."
          />
          <FilterDropdown
            allLabel="Semua"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={(value) => {
              setCategory(value)
              setPage(1)
            }}
            icon="list-filter"
          />
        </div>
      }
      footer={isMobile ? null : pagination}
    >
      <div className="overflow-x-auto px-4 sm:px-6">
        {/* Phones show name, sold and revenue; a tap opens the rest */}
        <div className="sm:min-w-[700px]">
          <div className={`${ROW_GRID} py-2 text-xs leading-[18px] font-medium text-[#8f99a7]`}>
            <div className="flex items-center gap-2.5">
              <SortHeader label="#" sortKey="rank" sort={sort} onSort={toggleSort} align="start" />
              <span>Produk</span>
            </div>
            <span className="hidden text-center sm:block">Kategori</span>
            <SortHeader label="Terjual" sortKey="soldCount" sort={sort} onSort={toggleSort} />
            <span className="hidden text-right sm:block">Harga</span>
            <SortHeader label="Revenue" sortKey="revenue" sort={sort} onSort={toggleSort} />
            <span className="hidden justify-end sm:flex">
              <SortHeader label="Growth" sortKey="changePercent" sort={sort} onSort={toggleSort} />
            </span>
          </div>

          {pageRows.length === 0 && <p className="py-12 text-center text-sm text-[#8f99a7]">Tidak ada produk ditemukan</p>}

          {pageRows.map((product) => (
            <button
              key={product.name}
              type="button"
              onClick={() => onSelect(product)}
              className={`${ROW_GRID} w-full border-t border-[#f5f6f8] py-3 text-left hover:bg-[#fafbff]`}
            >
              <span className="flex min-w-0 items-center gap-2.5 sm:gap-4">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#f2f3f7] text-[11px] font-semibold text-[#8f99a7]">
                  {product.rank}
                </span>
                <span className="line-clamp-2 text-sm leading-[21px] font-semibold text-[#20242d]">{product.name}</span>
              </span>
              <span className="hidden justify-center sm:flex">
                <Pill tone={product.category === 'Minuman' ? 'blue' : 'amber'}>{product.category}</Pill>
              </span>
              <span className="text-right text-[13px] font-medium text-[#20242d]">{formatRupiah(product.soldCount)}</span>
              <span className="hidden text-right text-[13px] text-[#6a7789] sm:block">Rp{formatRupiah(product.price)}</span>
              <span className="text-right text-[13px] font-semibold text-[#20242d]">Rp{formatRupiah(product.revenue)}</span>
              <span className="hidden justify-end sm:flex">
                <TrendIndicator changePercent={product.changePercent} />
              </span>
            </button>
          ))}
        </div>
      </div>
      {/* Inside the scrolling part, where it can tell that the end is reached */}
      {isMobile && <div className="px-4 pb-4">{pagination}</div>}
    </DialogPanel>
  )
}
