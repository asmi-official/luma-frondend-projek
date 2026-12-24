import { useEffect, useRef, useState } from 'react'
import { useInfiniteProducts, type Product } from '../../../api/product'
import { useProductCategoryOptions } from '../../../api/productCategory'
import type { PromoProduct } from '../../../pages/data-master/event-promo/types'
import { formatRupiahWithPrefix } from '../../../utils/currency'
import FilterDropdown from '../../global/FilterDropdown'
import PickerDrawer, { PickerMessage, PickerPanel, PickerRow } from '../../global/PickerDrawer'
import ProductThumbnail from '../../global/ProductThumbnail'
import { toPromoProduct } from './toPromoProduct'

const PAGE_SIZE = 20

type PromoProductPickerDrawerProps = {
  open: boolean
  /** The promo's branch: only its products can be picked */
  branchId: string | null
  selected: PromoProduct[]
  /** Also list products that are not for sale right now */
  includeInactive?: boolean
  onClose: () => void
  onConfirm: (selected: PromoProduct[]) => void
}

export default function PromoProductPickerDrawer({ open, ...content }: PromoProductPickerDrawerProps) {
  return (
    <PickerDrawer open={open} onClose={content.onClose}>
      <PickerContent {...content} />
    </PickerDrawer>
  )
}

type PickerContentProps = Omit<PromoProductPickerDrawerProps, 'open'>

function PickerContent({ branchId, selected, includeInactive = false, onClose, onConfirm }: PickerContentProps) {
  const [draft, setDraft] = useState<PromoProduct[]>(selected)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)

  const scrollRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const categoryOptions = useProductCategoryOptions(branchId)

  const { data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteProducts({
    search: search.trim() || undefined,
    filter: [
      ...(branchId ? [{ key: 'company_id' as const, operator: 'equal' as const, value: branchId }] : []),
      ...(includeInactive ? [] : [{ key: 'active' as const, operator: 'equal' as const, value: true }]),
      ...(categoryId ? [{ key: 'category_id' as const, operator: 'equal' as const, value: categoryId }] : []),
    ],
    sort: 'created_at',
    order: 'desc',
    limit: PAGE_SIZE,
  })

  const products = data?.pages.flatMap((page) => page.data) ?? []

  // Load the next page whenever the end of the list scrolls into view (also covers a first page that doesn't fill the box)
  useEffect(() => {
    const root = scrollRef.current
    const sentinel = sentinelRef.current
    if (!root || !sentinel || !hasNextPage || isFetchingNextPage) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage()
      },
      { root, rootMargin: '120px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, products.length])

  // Selection is kept as snapshots, so it survives search/filter changes that hide a selected product
  const toggleProduct = (product: Product) => {
    setDraft((current) =>
      current.some((item) => item.id === product.id)
        ? current.filter((item) => item.id !== product.id)
        : [...current, toPromoProduct(product)],
    )
  }

  return (
    <PickerPanel
      title="Pilih Produk"
      itemLabel="produk"
      count={draft.length}
      search={search}
      onSearch={setSearch}
      filter={
        <FilterDropdown
          allLabel="Semua Kategori"
          searchPlaceholder="Cari kategori..."
          options={categoryOptions}
          value={categoryId}
          onChange={setCategoryId}
        />
      }
      listRef={scrollRef}
      onClose={onClose}
      onConfirm={() => onConfirm(draft)}
    >
      {isLoading && <PickerMessage>Memuat produk...</PickerMessage>}
      {!isLoading && products.length === 0 && <PickerMessage>Tidak ada produk ditemukan</PickerMessage>}

      {products.map((product) => (
        <PickerRow
          key={product.id}
          isSelected={draft.some((item) => item.id === product.id)}
          onToggle={() => toggleProduct(product)}
          leading={<ProductThumbnail src={product.photo_url} />}
          title={product.name}
          detail={
            <span className="flex items-center gap-[5px] whitespace-nowrap">
              {product.category}
              <span className="size-[5px] shrink-0 rounded-full bg-[#d0d5dc]" />
              {formatRupiahWithPrefix(Number(product.sell_price))}
            </span>
          }
        />
      ))}

      <div ref={sentinelRef} className="h-px w-full" />
      {isFetchingNextPage && <p className="w-full py-3 text-center text-xs text-[#8f99a7]">Memuat produk lainnya...</p>}
    </PickerPanel>
  )
}
