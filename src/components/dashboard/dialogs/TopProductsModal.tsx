import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { productRankingOptions, type DashboardScope, type ProductSales, type ProductSort } from '../../../api/dashboard'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue'
import { useIsMobile } from '../../../hooks/useIsMobile'
import { usePagedQuery } from '../../../hooks/usePagedQuery'
import { usePageSize } from '../../../hooks/usePageSize'
import { formatNumber, formatRupiahWithPrefix } from '../../../utils/currency'
import DialogPanel from '../../global/DialogPanel'
import FilterDropdown from '../../global/FilterDropdown'
import { ToolbarSearch } from '../../global/ListToolbar'
import Pagination from '../../global/Pagination'
import { capitalize, periodPhrase } from '../dashboardText'
import { TrendIndicator } from '../TrendIndicator'
import { Pill } from './dialogParts'

type TopProductsModalProps = {
  onClose: () => void
  scope: DashboardScope
  onSelect: (product: ProductSales) => void
}

function SortHeader({
  label,
  sortKey,
  sort,
  onSort,
  align = 'end',
}: {
  label: string
  sortKey: ProductSort
  sort: { key: ProductSort; desc: boolean }
  onSort: (key: ProductSort) => void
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
  'grid grid-cols-[minmax(0,1fr)_60px_92px] items-center gap-x-2 sm:gap-x-3 sm:grid-cols-[minmax(160px,1fr)_96px_72px_88px_120px_80px]'

/** "Produk / Layanan Terlaris" — every product with search, category filter, sorting and pages */
export function TopProductsModal({ onClose, scope, onSelect }: TopProductsModalProps) {
  const isMobile = useIsMobile()
  const pageSize = usePageSize()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [sort, setSort] = useState<{ key: ProductSort; desc: boolean }>({ key: 'rank', desc: false })
  const [page, setPage] = useState(1)

  const keyword = useDebouncedValue(search.trim())
  const { data, isLoading, isError, more } = usePagedQuery(
    (page) =>
      productRankingOptions({
        ...scope,
        search: keyword || undefined,
        category: category ?? undefined,
        sort: sort.key,
        order: sort.desc ? 'desc' : 'asc',
        page,
        limit: pageSize,
      }),
    page,
  )
  const products = data?.data ?? []
  const totalItems = data?.meta.total ?? 0
  const currentPage = data?.meta.page ?? page
  const rangeStart = products.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  // Rank sorts ascending first; the figures sort biggest first
  const toggleSort = (key: ProductSort) => {
    setSort((current) => (current.key === key ? { key, desc: !current.desc } : { key, desc: key !== 'rank' }))
    setPage(1)
  }

  const pagination = (
    <Pagination
      page={currentPage}
      totalPages={data?.meta.total_pages ?? 1}
      onChange={setPage}
      rangeStart={rangeStart}
      rangeEnd={rangeStart + products.length - (products.length ? 1 : 0)}
      totalItems={totalItems}
      itemLabel="produk"
      more={more}
    />
  )

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={860}
      title="Produk / Layanan Terlaris"
      subtitle={capitalize(periodPhrase(scope.period))}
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
            options={(data?.categories ?? []).map((name) => ({ value: name, label: name }))}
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
            <SortHeader label="Terjual" sortKey="sold" sort={sort} onSort={toggleSort} />
            <span className="hidden text-right sm:block">Harga</span>
            <SortHeader label="Pendapatan" sortKey="revenue" sort={sort} onSort={toggleSort} />
            <span className="hidden justify-end sm:flex">
              <SortHeader label="Tren" sortKey="growth" sort={sort} onSort={toggleSort} />
            </span>
          </div>

          {products.length === 0 && (
            <p className="py-12 text-center text-sm text-[#8f99a7]">
              {isLoading ? 'Memuat...' : isError ? 'Produk gagal dimuat. Coba buka lagi.' : 'Tidak ada produk ditemukan'}
            </p>
          )}

          {products.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelect(product)}
              className={`${ROW_GRID} w-full border-t border-[#f5f6f8] py-3 text-left hover:bg-[#fafbff]`}
            >
              <span className="flex min-w-0 items-center gap-2.5 sm:gap-4">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#f2f3f7] text-[11px] font-semibold text-[#8f99a7]">
                  {product.rank}
                </span>
                <span className="line-clamp-3 text-sm sm:line-clamp-2 leading-[21px] font-semibold text-[#20242d]">{product.name}</span>
              </span>
              <span className="hidden justify-center sm:flex">
                <Pill tone="blue">{product.category}</Pill>
              </span>
              <span className="text-right text-[13px] font-medium text-[#20242d]">{formatNumber(product.sold)}</span>
              <span className="hidden text-right text-[13px] text-[#6a7789] sm:block">{formatRupiahWithPrefix(product.sell_price)}</span>
              <span className="text-right text-[13px] font-semibold text-[#20242d]">{formatRupiahWithPrefix(product.revenue)}</span>
              <span className="hidden justify-end sm:flex">
                <TrendIndicator changePercent={product.growth_percent} />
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
