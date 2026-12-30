import type { MenuProduct } from '../../api/customerMenu'
import { formatRupiahWithPrefix } from '../../utils/currency'
import PromoNote from '../global/PromoNote'
import { promoLabel, promoPeriod } from './menuPromo'
import MenuPhoto from './MenuPhoto'
import MenuPrice from './MenuPrice'
import MenuSheet from './MenuSheet'
import PortionStepper from './PortionStepper'

type ProductDetailSheetProps = {
  open: boolean
  onClose: () => void
  product: MenuProduct
  quantity: number
  onQuantityChange: (quantity: number) => void
}

/** One product in full: large photo, the whole description and the portions to order */
export default function ProductDetailSheet({ open, onClose, product, quantity, onQuantityChange }: ProductDetailSheetProps) {
  const primaryButton = 'h-11 flex-1 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:bg-[#eceef0] disabled:text-[#6a7789]'

  return (
    <MenuSheet
      open={open}
      onClose={onClose}
      title="Detail Menu"
      footer={
        <div className="flex items-center gap-3">
          {quantity > 0 ? (
            <>
              <PortionStepper productName={product.name} quantity={quantity} onChange={onQuantityChange} className="w-32" />
              <button type="button" onClick={onClose} className={primaryButton}>
                Selesai · {formatRupiahWithPrefix(product.price * quantity)}
              </button>
            </>
          ) : (
            <button type="button" onClick={() => onQuantityChange(1)} disabled={!product.is_available} className={primaryButton}>
              {product.is_available ? 'Tambah ke Pesanan' : 'Sedang habis'}
            </button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="overflow-hidden rounded-2xl">
          <MenuPhoto product={product} className="aspect-[4/3]" />
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-[#6a7789]">{product.category}</p>
          <h3 className="text-xl leading-[1.3] font-bold break-words text-[#20242d]">{product.name}</h3>
          <MenuPrice product={product} className="text-lg" />
        </div>
        {product.promo && (
          <PromoNote title={`${product.promo.name}: ${promoLabel(product.promo)}`}>{promoPeriod(product.promo)}</PromoNote>
        )}
        {product.description && <p className="text-sm leading-[1.6] break-words whitespace-pre-line text-[#4d5057]">{product.description}</p>}
      </div>
    </MenuSheet>
  )
}
