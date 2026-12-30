import { Check, Clock, MapPin, Plus } from 'lucide-react'
import type { ShopProduct } from '../../api/shop'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'
import PromoBadge from '../global/PromoBadge'
import { describeMinOrder, offersOf } from './cart'

type BulkProductCardProps = {
  product: ShopProduct
  branchName: string
  isInCart: boolean
  onAdd: () => void
  onOpen: () => void
}

/** One product of the bulk catalogue: price per unit, minimum order, and which branch makes it */
export default function BulkProductCard({ product, branchName, isInCart, onAdd, onOpen }: BulkProductCardProps) {
  const { name, photo_url, lead_time_days, promo } = product

  return (
    <li className="relative flex flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_6px_18px_#4350c412]">
      <button type="button" onClick={onOpen} aria-label={`Lihat detail ${name}`} className="flex flex-1 flex-col text-left">
        <ProductThumbnail src={photo_url} iconSize={36} placeholderClassName="bg-[#eef0fb]" className="aspect-square w-full" />
        {promo && <PromoBadge label={promo.label} />}
        <span className="flex w-full flex-1 flex-col gap-1 px-3 pt-3">
          <span className="line-clamp-2 text-sm leading-[1.35] font-semibold">{name}</span>
          {offersOf(product).map(({ kind, price, unit }) => (
            <span key={kind} className="leading-[1.3] break-words">
              <span className="font-bold text-[#4350c4]">{formatRupiahWithPrefix(price)}</span>
              <span className="text-xs text-[#5d6979]"> / {unit}</span>
            </span>
          ))}
          {promo?.left && <span className="text-xs leading-[1.35] font-semibold text-[#b01f31]">{promo.left}</span>}
          <span className="mt-0.5 mr-11 w-fit rounded-[7px] bg-[#fff3df] px-1.5 py-0.5 text-[11.5px] font-semibold text-[#875300]">
            Min. {describeMinOrder(product)}
          </span>
          <span className="mr-11 flex h-4 items-center gap-1 text-xs text-[#5d6979]">
            {lead_time_days !== null && (
              <>
                <Clock size={13} />
                {lead_time_days} hari
              </>
            )}
          </span>
        </span>
        <span className="mt-2.5 flex w-full items-center gap-1 border-t border-[#f0f1f6] px-3 py-2.5 text-xs text-[#5d6979]">
          <MapPin size={13} className="shrink-0" />
          <span className="truncate">{branchName}</span>
        </span>
      </button>
      <button
        type="button"
        onClick={isInCart ? onOpen : onAdd}
        aria-label={isInCart ? `${name} sudah di keranjang, ubah jumlahnya` : `Tambah ${name} ke keranjang`}
        className={`absolute right-3 bottom-[50px] flex size-10 items-center justify-center rounded-xl text-white ${isInCart ? 'bg-[#17734a]' : 'bg-[#4e5bd6] hover:bg-[#3f4bc0]'}`}
      >
        {isInCart ? <Check size={18} /> : <Plus size={18} />}
      </button>
    </li>
  )
}
