import type { OrderPromoOffer } from '../../api/tradePromo'
import CheckIcon from '../../icon/CheckIcon'
import { useAccess } from '../../hooks/useAccess'
import { formatShortMonthDate } from '../../utils/date'
import FieldLabel from '../global/FieldLabel'
import MoneySummary from '../global/MoneySummary'
import RadioCards from '../global/RadioCards'
import WarningNote from '../global/WarningNote'
import { formatBenefit } from '../trade-promo/promoText'
import type { OrderPromoState } from './useOrderPromo'

/** Promos that fit the products and the customer. One order uses one promo at most */
export function OrderPromoField({ promo }: { promo: OrderPromoState }) {
  const { offers, picked, pick, isCounting, subtotal, total } = promo
  if (offers.length === 0) return null
  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel>Promo yang cocok</FieldLabel>
      {offers.map((offer) => (
        <PromoCard key={offer.id} offer={offer} isPicked={offer.id === picked?.id} onToggle={() => pick(offer.id === picked?.id ? null : offer.id)} />
      ))}
      {picked && isCounting && <p className="text-[13px] text-[#6a7789]">Menghitung promonya...</p>}
      {picked && !isCounting && (
        <>
          {picked.form === 'goods' ? (
            <p className="flex justify-between gap-3 rounded-xl border border-[#ebedf1] px-4 py-3 text-[13px] text-[#20242d]">
              <span className="min-w-0 break-words">{picked.free_product!.name} (Bonus)</span>
              <span className="shrink-0 font-semibold text-[#149042]">{formatBenefit(picked, promo.paysRest ? picked.full : picked.covered)} gratis</span>
            </p>
          ) : (
            <MoneySummary rows={[['Subtotal', subtotal], ['Potongan promo', total - subtotal]]} total={['Dibayar customer', total]} />
          )}
          <ShortLimit promo={promo} offer={picked} />
        </>
      )}
    </div>
  )
}

function describeOffer(offer: OrderPromoOffer) {
  const { blocked, covered, rest, own_rest, is_own_limit, ends_on } = offer
  if (blocked) return `Belum bisa dipakai: ${blocked}`
  if (covered === 0) return is_own_limit ? 'Jatah customer ini sudah habis' : 'Limitnya sudah habis'
  return `Sampai ${formatShortMonthDate(ends_on)}${rest === null ? '' : `, sisa limit ${formatBenefit(offer, rest)}`}${own_rest === null ? '' : `, jatah customer ini ${formatBenefit(offer, own_rest)}`}`
}

function PromoCard({ offer, isPicked, onToggle }: { offer: OrderPromoOffer; isPicked: boolean; onToggle: () => void }) {
  const { name, benefit, funded_by, supplier_name, blocked, covered } = offer
  const isOff = blocked !== null || covered === 0
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isPicked}
      disabled={isOff}
      onClick={onToggle}
      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-[13px] leading-[1.5] ${isPicked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#ebedf1] bg-white'} ${isOff ? 'bg-[#fafafb]' : 'hover:border-[#4e5bd6]'}`}
    >
      <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded ${isPicked ? 'bg-[#4e5bd6] text-white' : 'border border-[#cbced2] bg-white'}`}>{isPicked && <CheckIcon size={13} />}</span>
      <span className="min-w-0 break-words text-[#6a7789]">
        <span className="block text-sm font-semibold text-[#20242d]">{name}</span>
        <span className="block">{benefit}, ditanggung {funded_by === 'self' ? 'sendiri' : supplier_name}</span>
        <span className={`block ${isOff ? 'text-[#8a5a3c]' : ''}`}>{describeOffer(offer)}</span>
      </span>
    </button>
  )
}

/** The limit is nearly used up: the customer gets less, or the Owner pays the difference */
function ShortLimit({ promo: { isShort, paysRest, setPaysRest }, offer }: { promo: OrderPromoState; offer: OrderPromoOffer }) {
  const { isOwner } = useAccess()
  if (!isShort) return null
  const { covered, full } = offer
  const left = formatBenefit(offer, covered)
  return (
    <>
      <WarningNote title={`${offer.is_own_limit ? 'Jatah customer ini' : 'Limitnya'} tinggal ${left}`}>Seharusnya customer mendapat {formatBenefit(offer, full)}.{!isOwner && ' Hanya Owner yang bisa menanggung selisihnya.'}</WarningNote>
      {isOwner && (
        <RadioCards
          options={[
            { value: 'limit', title: `${left} saja`, description: 'Sebatas sisa limitnya' },
            { value: 'self', title: `Tetap ${formatBenefit(offer, full)}`, description: `${formatBenefit(offer, full - covered)} kita tanggung sendiri` },
          ]}
          value={paysRest ? 'self' : 'limit'}
          onChange={(value) => setPaysRest(value === 'self')}
        />
      )}
    </>
  )
}
