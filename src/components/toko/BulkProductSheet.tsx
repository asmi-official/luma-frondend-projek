import type { ReactNode } from 'react'
import type { ShopProduct } from '../../api/shop'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'
import PromoNote from '../global/PromoNote'
import { formatShortMonthDate } from '../../utils/date'
import MenuSheet from '../menu-pelanggan/MenuSheet'
import { amountTotal, describeFirst, describeMinOrder, minAmount, offersOf, unitsOf, type OrderAmount } from './cart'
import ProductAmount from './ProductAmount'

type BulkProductSheetProps = {
  open: boolean
  onClose: () => void
  product: ShopProduct
  branchName: string
  amount: OrderAmount
  onAmountChange: (amount: OrderAmount) => void
}

/** One product in full, with the quantity to order */
export default function BulkProductSheet({ open, onClose, product, branchName, amount, onAmountChange }: BulkProductSheetProps) {
  const { name, category, description, photo_url, unit, lead_time_days, promo } = product
  const units = unitsOf(product, amount)
  const offers = offersOf(product)
  const hasChoice = offers.length > 1
  const button = 'h-11 min-w-0 flex-1 rounded-xl bg-[#4e5bd6] px-3 text-sm font-semibold text-white hover:bg-[#3f4bc0]'

  return (
    <MenuSheet
      open={open}
      onClose={onClose}
      title="Detail Produk"
      footer={
        units > 0 ? (
          <div className="flex flex-col gap-3">
            <p className="flex justify-between gap-3 text-sm">
              <span className="text-[#5d6979]">Subtotal</span>
              <b className="text-[#4350c4]">{formatRupiahWithPrefix(amountTotal(product, amount))}</b>
            </p>
            <div className="flex gap-3">
              {!hasChoice && <ProductAmount product={product} amount={amount} onChange={onAmountChange} className="w-44" />}
              <button type="button" onClick={onClose} className={button}>Selesai</button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => onAmountChange(minAmount(product))} className={`${button} w-full`}>
            Tambah {describeFirst(product)}
          </button>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ProductThumbnail src={photo_url} iconSize={48} placeholderClassName="bg-[#eef0fb]" className="aspect-[4/3] w-full rounded-2xl" />
        <div className="flex flex-col gap-1">
          <p className="text-xs text-[#5d6979]">{category}</p>
          <h3 className="text-xl leading-[1.3] font-bold break-words">{name}</h3>
          {!hasChoice && (
            <p>
              <span className="text-lg font-bold text-[#4350c4]">{formatRupiahWithPrefix(offers[0].price)}</span>
              <span className="text-sm text-[#5d6979]"> / {offers[0].unit}{offers[0].contents && `, isi ${offers[0].contents}`}</span>
            </p>
          )}
        </div>
        {promo && (
          <PromoNote title={`${promo.name}: ${promo.benefit}`}>
            {promo.left && <p className="font-semibold text-[#b01f31]">{promo.left}, siapa cepat dia dapat.</p>}
            {promo.min_quantity > 1 && `Minimal beli ${formatNumber(promo.min_quantity)} ${unit}. `}Sampai {formatShortMonthDate(promo.ends_on)}. {promo.max_per_customer && `Maksimal ${promo.max_per_customer} per customer. `}Otomatis dihitung di keranjang.
          </PromoNote>
        )}
        {hasChoice && <ProductAmount product={product} amount={amount} onChange={onAmountChange} isCatalogue />}
        <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-[#f4f5fa] p-4">
          <Fact label="Minimal order">{describeMinOrder(product)}</Fact>
          <Fact label="Lama pengerjaan">{lead_time_days === null ? 'Tanya supplier' : `${lead_time_days} hari`}</Fact>
          {product.pack && units > 0 && <Fact label="Jumlah pesanan">{formatNumber(units)} {unit}</Fact>}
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
