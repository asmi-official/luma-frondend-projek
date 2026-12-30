import type { DebitNoteDetail, DebitNoteItem } from '../../api/debitNote'
import { formatMoney, formatRupiahWithPrefix } from '../../utils/currency'
import { formatPacked } from '../../utils/pack'
import InfoNote from '../global/InfoNote'

/** What each product was billed for and should have cost. Once paid, the right one is its price in Inventory */
export function NotePrices({ note: { items, status } }: { note: DebitNoteDetail }) {
  if (items.length === 0) return null
  const isPaid = status === 'paid'
  return (
    <>
      <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
        <h3 className="text-sm font-semibold text-[#20242d]">{isPaid ? 'Harga beli di Inventory' : 'Yang harganya beda'}</h3>
        <ul className="flex flex-col divide-y divide-[#f0f1f5]">{items.map((item) => <Price key={item.id} item={item} />)}</ul>
      </section>
      {isPaid && <InfoNote title="Untuk stok yang masih ada">Penjualan yang sudah tercatat tidak berubah, supaya laporan bulan lalu tetap sama.</InfoNote>}
    </>
  )
}

function Price({ item: { order_item, quantity, billed_price, agreed_price, amount } }: { item: DebitNoteItem }) {
  const { name, unit, pack_unit, pack_size } = order_item
  const size = pack_unit && pack_size ? pack_size : 1
  return (
    <li className="flex flex-col gap-0.5 py-2.5 first:pt-0 last:pb-0">
      <span className="font-medium break-words text-[#20242d]">{name}, {formatPacked({ ...order_item, quantity })}</span>
      <span className="flex justify-between gap-4 text-[#6a7789]">
        per {pack_unit ?? unit}
        <span className="text-right">
          <s className="text-[#8f99a7]">{formatMoney(billed_price * size)}</s> <b className="font-semibold text-[#20242d]">{formatMoney(agreed_price * size)}</b>
        </span>
      </span>
      <span className="flex justify-between gap-4 text-[#6a7789]">
        Selisih
        <span className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(amount)}</span>
      </span>
    </li>
  )
}
