import { ExternalLink, ShieldCheck } from 'lucide-react'
import { VA_BANK_LABELS } from '../../pages/kasir/types'
import type { MidtransProof, PaymentProof, TransferProof } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'

type Row = { label: string; value: string | null | undefined }

const receivedRow = ({ gross_amount }: PaymentProof): Row => ({ label: 'Nominal diterima', value: gross_amount && formatRupiahWithPrefix(Number(gross_amount)) })

const midtransRows = (proof: MidtransProof): Row[] => [
  { label: 'ID transaksi Midtrans', value: proof.transaction_id },
  { label: 'No. referensi', value: proof.reference_id },
  { label: 'Bank', value: proof.bank && VA_BANK_LABELS[proof.bank] },
  { label: 'Kode perusahaan', value: proof.biller_code },
  { label: proof.biller_code ? 'Kode bayar' : 'Nomor VA', value: proof.va_number },
  { label: 'Dibayar lewat', value: proof.issuer?.toUpperCase() },
  receivedRow(proof),
  { label: 'Waktu lunas', value: proof.settlement_time && `${proof.settlement_time} WIB` },
  { label: 'Status', value: proof.transaction_status },
]

const transferRows = (proof: TransferProof): Row[] => [{ label: 'Bank', value: proof.bank }, { label: 'Nomor rekening', value: proof.account_no }, receivedRow(proof)]

/** Proof that the money arrived: from Midtrans, to match with its dashboard, or the transfer proof of the customer */
export function PaymentProofCard({ proof }: { proof: PaymentProof }) {
  const isTransfer = proof.provider === 'TRANSFER'
  const rows = isTransfer ? transferRows(proof) : midtransRows(proof)
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#c8e9d4] bg-[#f4fbf7] p-4 text-xs leading-[1.4]">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-[#20242d]">
        <ShieldCheck size={16} className="text-[#149042]" />
        {isTransfer ? 'Bukti Transfer' : 'Bukti Pembayaran Midtrans'}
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
      {isTransfer && (
        <a href={proof.proof_url} target="_blank" rel="noreferrer" className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#149042] bg-white font-semibold text-[#149042] hover:bg-[#e7f4ec]">
          <ExternalLink size={14} />
          Lihat Bukti dari Pelanggan
        </a>
      )}
    </section>
  )
}
