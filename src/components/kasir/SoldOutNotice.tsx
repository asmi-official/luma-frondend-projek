import { Link } from 'react-router-dom'
import type { Product } from '../../api/product'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import PhotoOverlay from '../global/PhotoOverlay'

type SoldOutNoticeProps = {
  product: Product
  /** See soldOutReason */
  reason: string
}

/** Why a product cannot be sold, over its photo so every card keeps the same height. Who may fill it goes there from here; the others know whom to tell */
export default function SoldOutNotice({ product: { id, made_to_order }, reason }: SoldOutNoticeProps) {
  const { menus } = useAccess()
  const canFill = canOpenMenu(menus, made_to_order ? 'Inventory' : 'Produk')
  return (
    <PhotoOverlay>
      <p className="line-clamp-3 w-full font-semibold break-words" title={reason}>
        {reason}
      </p>
      {canFill ? (
        <Link
          to={made_to_order ? routeByLabel.Inventory : `${routeByLabel.Produk}/${id}/update`}
          className="flex h-8 shrink-0 items-center rounded-lg bg-white px-3 font-semibold text-[#4e5bd6] no-underline hover:bg-[#eef0ff]"
        >
          Isi Stok
        </Link>
      ) : (
        <p className="shrink-0 text-[11px]">Beri tahu yang mengurus stok</p>
      )}
    </PhotoOverlay>
  )
}
