import type { CartPromo } from '../../api/shop'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import PromoNote from '../global/PromoNote'

/** The promo of one branch's order: what it gives, or how much more to order for it */
export default function CartPromoRow({ promo: { name, benefit, discount, free, missing, unit, is_limited, is_own_limit, is_used_up, has_others } }: { promo: CartPromo }) {
  if (is_used_up) {
    return (
      <div className="pt-3">
        <PromoNote title={`Jatah ${name} Anda sudah terpakai`}>Pesanan ini memakai harga normal.</PromoNote>
      </div>
    )
  }
  if (missing > 0) {
    return (
      <div className="pt-3">
        <PromoNote title={`Tambah ${formatNumber(missing)} ${unit} lagi, dapat promo`}>{benefit}</PromoNote>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-1.5 pt-3">
      <PromoNote title={name}>
        {benefit}.{is_limited && (is_own_limit ? ' Sisa jatah Anda tinggal ini.' : ' Sisa promonya tinggal ini.')}
        {has_others && ' Satu pesanan memakai satu promo, dan ini yang paling hemat.'}
      </PromoNote>
      <p className="flex justify-between gap-3 px-1 pt-1 text-sm">
        <span className="min-w-0 break-words text-[#5d6979]">{free ? `Bonus ${formatNumber(free.quantity)} ${free.unit} ${free.name}` : 'Potongan promo'}</span>
        <b className="shrink-0 text-[#149042]">{free ? 'Gratis' : `-${formatRupiahWithPrefix(discount)}`}</b>
      </p>
    </div>
  )
}
