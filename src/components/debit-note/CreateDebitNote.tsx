import { saveDebitNote, type DebitNoteDetail } from '../../api/debitNote'
import type { TradePromoDetail } from '../../api/tradePromo'
import { formatShortMonthDate } from '../../utils/date'
import InfoNote from '../global/InfoNote'
import { PriceOverlapWarning } from '../trade-promo/PriceOverlapWarning'
import { ClaimForm } from './ClaimForm'

type CreateDebitNoteProps = { promo: TradePromoDetail; onClose: () => void; onCreated: (note: DebitNoteDetail) => void }

/** Asks the supplier to pay what it promised for the orders that used its promo */
export function CreateDebitNote({ promo, onClose, onCreated }: CreateDebitNoteProps) {
  return (
    <ClaimForm
      title="Buat Debit Note"
      submitLabel="Kirim Debit Note"
      promo={promo}
      unit={promo.products[0].unit}
      usages={promo.usages}
      canClaim={({ claim }) => claim.state === 'ready'}
      onSend={(usage_ids) => saveDebitNote({ claim: { trade_promo_id: promo.id, usage_ids } })}
      onClose={onClose}
      onSent={onCreated}
      lead={<p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{promo.name}, {promo.supplier_name}</p>}
    >
      <PriceOverlapWarning isClaim branchId={promo.company_id} supplierId={promo.supplier_id} names={promo.products.map(({ name }) => name)} />
      <InfoNote title="Boleh diklaim bertahap">Satu SO hanya bisa diklaim satu kali. Sisanya menyusul paling lambat {formatShortMonthDate(promo.claim_until!)}.</InfoNote>
    </ClaimForm>
  )
}
