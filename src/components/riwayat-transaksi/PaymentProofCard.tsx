import { ShieldCheck } from 'lucide-react'
import { VA_BANK_LABELS } from '../../pages/kasir/types'
import type { PaymentProof } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'

/** Proof from Midtrans that the money arrived, to match with the Midtrans dashboard */
export function PaymentProofCard({ proof }: { proof: PaymentProof }) {
  const rows = [
    { label: 'ID transaksi Midtrans', value: proof.transaction_id },
    { label: 'No. referensi', value: proof.reference_id },
    { label: 'Bank', value: proof.bank && VA_BANK_LABELS[proof.bank] },
    { label: 'Kode perusahaan', value: proof.biller_code },
    { label: proof.biller_code ? 'Kode bayar' : 'Nomor VA', value: proof.va_number },
    { label: 'Dibayar lewat', value: proof.issuer?.toUpperCase() },
    { label: 'Nominal diterima', value: proof.gross_amount && formatRupiahWithPrefix(Number(proof.gross_amount)) },
    { label: 'Waktu lunas', value: proof.settlement_time && `${proof.settlement_time} WIB` },
    { label: 'Status', value: proof.transaction_status },
  ]
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#c8e9d4] bg-[#f4fbf7] p-4 text-xs leading-[1.4]">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-[#20242d]">
        <ShieldCheck size={16} className="text-[#149042]" />
        Bukti Pembayaran Midtrans
      </h3>
      <dl className="flex flex-col gap-2">
        {rows.map(
          ({ label, value }) =>
            value && (
              <div key={label} className="flex items-start justify-between gap-4">
                <dt className="shrink-0 text-[#6a7789]">{label}</dt>
                <dd className="text-right font-medium break-all text-[#20242d]">{value}</dd>
              </div>
            ),
        )}
      </dl>
    </section>
  )
}
