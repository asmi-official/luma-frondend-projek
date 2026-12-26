import { useEffect, useRef } from 'react'
import type { Product } from '../../api/product'
import type { ProductPromos } from '../../pages/kasir/types'
import KasirProductCard from './KasirProductCard'

type KasirProductGridProps = {
  products: Product[]
  promos: ProductPromos
  isLoading: boolean
  isError: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
  quantityOf: (productId: string) => number
  onAdd: (product: Product) => void
}

/** Product catalog with loading / empty / error states; loads the next page when its end scrolls into view */
export function KasirProductGrid({
  products,
  promos,
  isLoading,
  isError,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  quantityOf,
  onAdd,
}: KasirProductGridProps) {
  const loadMoreRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const target = loadMoreRef.current
    if (!target || !hasNextPage) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) onLoadMore()
      },
      { rootMargin: '200px' },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, onLoadMore])

  if (isLoading) return <p className="py-16 text-center text-sm text-[#8f99a7]">Memuat produk...</p>
  if (isError) return <p className="py-16 text-center text-sm text-[#d1293d]">Produk gagal dimuat. Silakan coba lagi.</p>
  if (products.length === 0) return <p className="py-16 text-center text-sm text-[#8f99a7]">Tidak ada produk ditemukan</p>

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-3 2xl:grid-cols-4">
        {products.map((product) => (
          <KasirProductCard
            key={product.id}
            product={product}
            promo={promos.get(product.id)}
            quantityInCart={quantityOf(product.id)}
            onAdd={() => onAdd(product)}
          />
        ))}
      </div>

      <div ref={loadMoreRef} />
      {isFetchingNextPage && <p className="py-4 text-center text-xs text-[#8f99a7]">Memuat produk lainnya...</p>}
    </>
  )
}
