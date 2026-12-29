import { Link } from 'react-router-dom'
import type { Product } from '../../api/product'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'

type SoldOutNoticeProps = {
  product: Product
  /** See soldOutReason */
  reason: string
}

/** Why a product cannot be sold. Who may fill it goes there from here; the others know whom to tell */
export default function SoldOutNotice({ product: { id, made_to_order }, reason }: SoldOutNoticeProps) {
  const { menus } = useAccess()
  const canFill = canOpenMenu(menus, made_to_order ? 'Inventory' : 'Produk')
  return (
    <div className="flex flex-col items-start gap-1.5 pb-1 text-xs leading-[1.4]">
      <p className="font-semibold break-words text-[#d1293d]">{reason}</p>
      {canFill ? (
        <Link to={made_to_order ? routeByLabel.Inventory : `${routeByLabel.Produk}/${id}/update`} className="flex h-8 items-center rounded-lg border border-[#4e5bd6] px-3 font-semibold text-[#4e5bd6] no-underline hover:bg-[#f7f8fc]">
          Isi Stok
        </Link>
      ) : (
        <p className="text-[#6a7789]">Beri tahu yang mengurus stok</p>
      )}
    </div>
  )
}
