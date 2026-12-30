import type { ShopProduct } from '../../api/shop'
import { formatRupiahWithPrefix } from '../../utils/currency'
import WarningNote from '../global/WarningNote'
import { describeMinOrder, MAX_UNITS, NOTHING, offersOf, packSuggestion, type Offer, type OrderAmount } from './cart'
import QuantityInput from './QuantityInput'

type ProductAmountProps = {
  product: ShopProduct
  amount: OrderAmount
  onChange: (amount: OrderAmount) => void
  /** Of the field when there is only one unit to order in */
  className?: string
  /** In the shop the price comes first, large */
  isCatalogue?: boolean
}

/** How much to order: one field, or one for the karton and one for loose units, each with its price */
export default function ProductAmount({ product, amount, onChange, className, isCatalogue = false }: ProductAmountProps) {
  const offers = offersOf(product)
  const suggestion = packSuggestion(product, amount)
  if (offers.length === 1) return <OfferInput offer={offers[0]} product={product} amount={amount} onChange={onChange} className={className} />

  return (
    <div className={`flex w-full flex-col gap-3 ${isCatalogue ? 'rounded-2xl border border-[#ebedf1] p-4' : ''}`}>
      {offers.map((offer) => (
        <div key={offer.kind} className="flex items-center justify-between gap-3">
          <OfferPrice offer={offer} isCatalogue={isCatalogue} />
          <OfferInput offer={offer} product={product} amount={amount} onChange={onChange} className="w-[168px] shrink-0 sm:w-[190px]" />
        </div>
      ))}
      {suggestion && (
        <WarningNote title={suggestion.text}>
          Kalau dijadikan {product.pack!.unit}, lebih murah {formatRupiahWithPrefix(suggestion.saving)}.
          <button type="button" onClick={() => onChange(suggestion.amount)} className="-mb-1 block h-9 font-semibold text-[#4e5bd6]">
            Jadikan {product.pack!.unit}
          </button>
        </WarningNote>
      )}
    </div>
  )
}

function OfferPrice({ offer: { label, unit, price, contents }, isCatalogue }: { offer: Offer; isCatalogue: boolean }) {
  const amount = formatRupiahWithPrefix(price)
  return (
    <p className="min-w-0 text-xs leading-[1.4] break-words text-[#6a7789]">
      <b className={`block font-semibold ${isCatalogue ? 'text-[15px] text-[#4350c4]' : 'text-[13px] text-[#20242d]'}`}>{isCatalogue ? amount : label}</b>
      {isCatalogue ? `per ${unit}${contents ? `, isi ${contents}` : ''}` : amount}
    </p>
  )
}

type OfferInputProps = Pick<ProductAmountProps, 'product' | 'amount' | 'onChange' | 'className'> & { offer: Offer }

function OfferInput({ offer: { kind, unit }, product, amount, onChange, className }: OfferInputProps) {
  const { pack, min_order, name } = product
  const isPack = kind === 'packs'
  // Beside an amount in the other unit, this one can be anything
  const isExtra = (isPack ? amount.loose : amount.packs) > 0
  const size = isPack ? pack!.size : 1
  return (
    <QuantityInput
      productName={name}
      unit={pack ? unit : undefined}
      minOrder={isExtra ? 0 : Math.max(1, Math.ceil(min_order / size))}
      step={pack ? 1 : undefined}
      max={Math.floor((MAX_UNITS - (isPack ? amount.loose : amount.packs * (pack?.size ?? 0))) / size)}
      quantity={amount[kind]}
      onChange={(next) => onChange(next === 0 && !isExtra ? NOTHING : { ...amount, [kind]: next })}
      className={className}
    />
  )
}

/** "1 karton = 24 botol, minimal 24 botol", or the one price it has */
export function describeOffer(product: ShopProduct) {
  const [offer, ...others] = offersOf(product)
  const minimum = `minimal ${describeMinOrder(product)}`
  if (others.length > 0) return `1 ${offer.unit} = ${offer.contents}, ${minimum}`
  return `${formatRupiahWithPrefix(offer.price)} per ${offer.unit}${offer.contents ? ` isi ${offer.contents}` : ''}, ${minimum}`
}
