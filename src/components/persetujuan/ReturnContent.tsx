import { downloadReturnDocument, type PublicReturn } from '../../api/returnDocument'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'
import { formatQuantity } from '../../utils/quantity'
import DownloadPdfButton from '../document/DownloadPdfButton'
import EvidencePhoto from '../global/EvidencePhoto'

/** What the return is about, in the words of who receives it */
export function ReturnContent({ row }: { row: PublicReturn }) {
  const isCustomer = row.type === 'sales'
  const isRefund = row.resolution === 'refund'
  // Damaged goods can be settled for less than their price, which the reader should see before agreeing
  const price = Math.round(row.items.reduce((sum, item) => sum + item.quantity * item.price, 0))
  const facts: [string, string | null | false][] = [
    ['Harga barangnya', isRefund && price !== row.refund_amount && formatRupiahWithPrefix(price)],
    [isCustomer ? 'Uang Anda kembali' : 'Uang yang diminta kembali', isRefund && (row.cash_amount > 0 || row.offset_amount === 0) && formatRupiahWithPrefix(row.cash_amount)],
    [isCustomer ? 'Memotong tagihan Anda' : 'Memotong tagihan', row.offset_amount > 0 && formatRupiahWithPrefix(row.offset_amount)],
    ['Penyelesaian', !isRefund && 'Barang pengganti tanpa tagihan'],
    ['Ditransfer ke', row.refund_account],
    ['Tetap dikirim', row.kept_items],
    ['Alasan', row.reason],
    ['Untuk', row.source_no],
    [row.seller.name, `Disetujui ${row.seller.approved_by}, ${formatDateTime(row.seller.approved_at)}`],
    [row.party.name, row.party.approved_at && `Disetujui ${row.party.approved_by}, ${formatDateTime(row.party.approved_at)}`],
  ]

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-[#f0f1f5] bg-white p-4 text-[13px] leading-[1.5] sm:p-6">
      <h2 className="text-base font-semibold text-[#20242d]">{row.kind === 'damaged' ? 'Barang yang rusak' : 'Yang tidak bisa dikirim'}</h2>
      <ul className="flex flex-col gap-2">
        {row.items.map(({ name, unit, quantity, price }, index) => (
          <li key={index} className="flex justify-between gap-4 font-medium text-[#20242d]">
            <span className="min-w-0 break-words">{name}</span>
            <span className="shrink-0 text-right">
              {formatQuantity(quantity)} {unit}
              {isRefund && <span className="block font-normal text-[#6a7789]">x {formatRupiahWithPrefix(price)}</span>}
            </span>
          </li>
        ))}
      </ul>
      {row.photo_url && <EvidencePhoto url={row.photo_url} title="Foto barang rusak" />}
      <dl className="flex flex-col gap-2 border-t border-dashed border-[#e4e6ed] pt-3">
        {facts.map(
          ([label, value]) =>
            value && (
              <div key={label} className="flex items-start justify-between gap-4">
                <dt className="max-w-[45%] shrink-0 break-words text-[#6a7789]">{label}</dt>
                <dd className="min-w-0 text-right font-medium break-words text-[#20242d]">{value}</dd>
              </div>
            ),
        )}
      </dl>
      {row.refund_proof_url && isCustomer && <EvidencePhoto url={row.refund_proof_url} title="Bukti transfer" />}
      {row.status !== 'cancelled' && <DownloadPdfButton label={row.party.approved_at ? 'Unduh PDF Resmi' : 'Unduh PDF Usulan'} onDownload={() => downloadReturnDocument(row)} />}
      {row.party.approved_at && row.status !== 'cancelled' && <p className="text-center text-[#6a7789]">Simpan PDF ini. Link ini juga tetap bisa dibuka kapan saja.</p>}
    </section>
  )
}
