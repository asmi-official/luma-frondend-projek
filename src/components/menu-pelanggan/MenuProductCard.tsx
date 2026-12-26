import type { MenuProduct } from '../../api/customerMenu'
import MenuPhoto from './MenuPhoto'
import MenuPrice from './MenuPrice'
import PortionStepper from './PortionStepper'

type MenuProductCardProps = {
  product: MenuProduct
  quantity: number
  onQuantityChange: (quantity: number) => void
  onOpenDetail: () => void
}

export default function MenuProductCard({ product, quantity, onQuantityChange, onOpenDetail }: MenuProductCardProps) {
  return (
    <li className={`flex flex-col overflow-hidden rounded-2xl border bg-white ${quantity > 0 ? 'border-[#4e5bd6]' : 'border-[#f0f1f5]'}`}>
      <button type="button" onClick={onOpenDetail} aria-label={`Lihat detail ${product.name}`} className="flex flex-1 flex-col text-left">
        <div className="w-full">
          <MenuPhoto product={product} className="aspect-square" />
        </div>
        <div className="flex w-full flex-1 flex-col gap-1 px-3 pt-3">
          <h3 className="line-clamp-2 text-sm leading-[1.35] font-semibold text-[#20242d]">{product.name}</h3>
          {product.description && <p className="line-clamp-2 text-xs leading-[1.45] text-[#6a7789]">{product.description}</p>}
          <div className="mt-auto pt-1">
            <MenuPrice product={product} />
          </div>
        </div>
      </button>
      <div className="p-3">
        {quantity > 0 ? (
          <PortionStepper productName={product.name} quantity={quantity} onChange={onQuantityChange} />
        ) : (
          <button
            type="button"
            onClick={() => onQuantityChange(1)}
            disabled={!product.is_available}
            className="h-10 w-full rounded-xl border border-[#4e5bd6] text-sm font-semibold text-[#4e5bd6] hover:bg-[#eef0ff] disabled:border-[#e4e6ed] disabled:bg-[#f7f8fc] disabled:text-[#6a7789]"
          >
            {product.is_available ? 'Tambah' : 'Habis'}
          </button>
        )}
      </div>
    </li>
  )
}
