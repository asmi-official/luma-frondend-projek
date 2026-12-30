import { Link } from 'react-router-dom'
import type { SupplierDebitNote } from '../../api/supplierDebitNote'
import { SUPPLIER_AGREEMENT_PATH, SUPPLIER_ORDER_PATH, SUPPLIER_PROMO_PATH } from '../../lib/publicPaths'
import { formatMoney, formatRupiahWithPrefix } from '../../utils/currency'
import { formatShortMonthDate } from '../../utils/date'
import { formatPacked } from '../../utils/pack'
import { formatQuantity } from '../../utils/quantity'
import { DocumentFacts, DocumentSection } from '../document/PublicDocument'
import EvidencePhoto from '../global/EvidencePhoto'
import { formatDay } from '../toko/orderStatus'

type NoteProps = { note: SupplierDebitNote }

/** What the supplier is billed for, with everything it needs to check that */
export function ClaimSubject({ note }: NoteProps) {
  if (note.promo) return <PromoClaimed note={note} promo={note.promo} />
  return (
    <>
      {note.type === 'price' ? <DearerGoods note={note} /> : <PaidCost note={note} />}
      <Proof note={note} />
    </>
  )
}

function PromoClaimed({ note, promo }: NoteProps & { promo: NonNullable<SupplierDebitNote['promo']> }) {
  const { quantity, unit, goods_name, amount, usages } = note
  return (
    <DocumentSection title="Klaim untuk">
      <DocumentFacts
        facts={[
          ['Promo', promo.name],
          ['Surat Promo', promo.promo_no],
          ['Promonya disetujui', `${promo.approved_by}, ${formatDay(promo.approved_at)}`],
          ['Dipakai di', `${usages.length} Sales Order`],
          ['Barang gratis', quantity !== null && `${formatQuantity(quantity)} ${unit} ${goods_name}`],
          [quantity === null ? 'Jumlah klaim' : 'Kalau diganti uang', formatRupiahWithPrefix(amount)],
        ]}
      />
      <Link to={SUPPLIER_PROMO_PATH.replace(':promoId', promo.id)} className="self-start font-semibold text-[#4e5bd6] hover:underline">Lihat Surat Promo</Link>
    </DocumentSection>
  )
}

function DearerGoods({ note: { items, description, agreements } }: NoteProps) {
  return (
    <DocumentSection title="Yang harganya beda">
      {items.map((item, index) => {
        const { name, unit, pack_unit, billed_price, agreed_price, amount } = item
        const per = `per ${pack_unit ?? unit}`
        return (
          <div key={index} className="flex flex-col gap-2 border-b border-[#f0f1f5] pb-3 last:border-b-0 last:pb-0">
            <p className="font-semibold break-words text-[#20242d]">{name}, {formatPacked(item)}</p>
            <DocumentFacts facts={[['Harga di PO', `${formatMoney(billed_price)} ${per}`], [agreements.length > 0 ? 'Harga kesepakatan' : 'Harga yang benar', `${formatMoney(agreed_price)} ${per}`], ['Selisih', formatRupiahWithPrefix(amount)]]} />
          </div>
        )
      })}
      {description && <p className="break-words text-[#6a7789]">{description}</p>}
    </DocumentSection>
  )
}

function PaidCost({ note: { subject, expense, seller, amount } }: NoteProps) {
  return (
    <DocumentSection title="Biaya yang ditagih">
      <DocumentFacts
        facts={[
          ['Biaya', subject.name],
          ['Untuk', subject.ref],
          [`Dibayar ${seller.name}`, expense && `${formatRupiahWithPrefix(expense.amount)}, ${formatShortMonthDate(expense.spent_on)}`],
          ['Anda tanggung paling banyak', expense?.max_amount != null && formatRupiahWithPrefix(expense.max_amount)],
          ['Ditagih', formatRupiahWithPrefix(amount)],
        ]}
      />
    </DocumentSection>
  )
}

function Proof({ note: { agreements, purchase_order_id, subject, proof_url, type } }: NoteProps) {
  return (
    <DocumentSection title="Bukti">
      {agreements.map(({ id, no, approved_by, approved_at }) => (
        <ProofLink key={id} to={SUPPLIER_AGREEMENT_PATH.replace(':agreementId', id)} title={`Kesepakatan ${no}`} description={`Disetujui ${approved_by}, ${formatDay(approved_at)}`} />
      ))}
      {purchase_order_id && <ProofLink to={SUPPLIER_ORDER_PATH.replace(':orderId', purchase_order_id)} title={subject.ref} description="Pesanan dan barang yang diterima" />}
      {proof_url && <EvidencePhoto url={proof_url} title={type === 'cost' ? 'Bukti bayar' : 'Bukti harga'} />}
    </DocumentSection>
  )
}

const ProofLink = ({ to, title, description }: { to: string; title: string; description: string }) => (
  <p className="flex items-start justify-between gap-4 text-[#6a7789]">
    <span className="min-w-0 break-words">
      <span className="block font-semibold text-[#20242d]">{title}</span>
      {description}
    </span>
    <Link to={to} className="shrink-0 font-semibold text-[#4e5bd6] hover:underline">Lihat</Link>
  </p>
)
