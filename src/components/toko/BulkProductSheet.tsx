import type { ReactNode } from 'react'
import type { ShopProduct } from '../../api/shop'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'
import MenuSheet from '../menu-pelanggan/MenuSheet'
import QuantityInput from './QuantityInput'

type BulkProductSheetProps = {
  open: boolean
  onClose: () => void
  product: ShopProduct
  branchName: string
  quantity: number
  onQuantityChange: (quantity: number) => void
}

/** One product in full, with the quantity to order */
export default function BulkProductSheet({ open, onClose, product, branchName, quantity, onQuantityChange }: BulkProductSheetProps) {
  const { name, category, description, photo_url, price, unit, min_order, lead_time_days } = product
  const button = 'h-11 min-w-0 flex-1 rounded-xl bg-[#4e5bd6] px-3 text-sm font-semibold text-white hover:bg-[#3f4bc0]'

  return (
    <MenuSheet
      open={open}
      onClose={onClose}
      title="Detail Produk"
      footer={
        quantity > 0 ? (
          <div className="flex flex-col gap-3">
            <p className="flex justify-between gap-3 text-sm">
              <span className="text-[#5d6979]">Subtotal</span>
              <b className="text-[#4350c4]">{formatRupiahWithPrefix(price * quantity)}</b>
            </p>
            <div className="flex gap-3">
              <QuantityInput productName={name} minOrder={min_order} quantity={quantity} onChange={onQuantityChange} className="w-44" />
              <button type="button" onClick={onClose} className={button}>Selesai</button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => onQuantityChange(min_order)} className={`${button} w-full`}>
            Tambah {formatNumber(min_order)} {unit}
          </button>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ProductThumbnail src={photo_url} iconSize={48} placeholderClassName="bg-[#eef0fb]" className="aspect-[4/3] w-full rounded-2xl" />
        <div className="flex flex-col gap-1">
          <p className="text-xs text-[#5d6979]">{category}</p>
          <h3 className="text-xl leading-[1.3] font-bold break-words">{name}</h3>
          <p>
            <span className="text-lg font-bold text-[#4350c4]">{formatRupiahWithPrefix(price)}</span>
            <span className="text-sm text-[#5d6979]"> / {unit}</span>
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-[#f4f5fa] p-4">
          <Fact label="Minimal order">{formatNumber(min_order)} {unit}</Fact>
          <Fact label="Lama pengerjaan">{lead_time_days === null ? 'Tanya supplier' : `${lead_time_days} hari`}</Fact>
          <Fact label="Dikirim dari">{branchName}</Fact>
        </dl>
        {description && <p className="text-sm leading-[1.6] break-words whitespace-pre-line text-[#4d5057]">{description}</p>}
      </div>
    </MenuSheet>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-[#5d6979]">{label}</dt>
      <dd className="text-sm font-semibold break-words">{children}</dd>
    </div>
  )
}
