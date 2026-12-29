import { useQuery } from '@tanstack/react-query'
import { similarOrdersOptions, type SimilarOrderSource } from '../../api/similarOrder'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'

const ADVICE: Record<SimilarOrderSource, string> = {
  inventory: 'Barang dari PO masuk stok lewat Terima Barang di PO-nya. Lanjutkan hanya kalau ini belanja yang lain.',
  purchases: 'Pembayaran PO masuk ke Pengeluaran sendiri lewat tombol Bayar di PO-nya. Lanjutkan hanya kalau ini belanja yang lain.',
}

type SimilarOrderNoticeProps = { from: SimilarOrderSource; companyId: string; names: string[] }

/** Warns before the same purchase is written down twice; it never stops anyone */
export default function SimilarOrderNotice({ from, companyId, names }: SimilarOrderNoticeProps) {
  // One text, because a new list on every render would never settle
  const typed = useDebouncedValue(names.map((name) => name.trim()).filter(Boolean).join('\n'))
  const { data: orders } = useQuery({ ...similarOrdersOptions(from, { company_id: companyId, name: typed.split('\n') }), enabled: Boolean(companyId && typed) })
  if (!typed || !orders?.length) return null

  return (
    <div role="status" className="w-full rounded-lg border border-[#f1d8c5] bg-[#fff4e8] px-3 py-2.5 text-[13px] leading-[1.5] break-words text-[#8a5a3c]">
      <p className="font-semibold">Mungkin sudah tercatat di Purchase Order</p>
      {orders.map(({ po_no, supplier_name, items }) => (
        <p key={po_no}>
          {po_no}, {supplier_name}: {items.join(', ')}
        </p>
      ))}
      <p className="pt-1">{ADVICE[from]}</p>
    </div>
  )
}
