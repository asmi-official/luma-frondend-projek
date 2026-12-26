import { Check } from 'lucide-react'
import { PAYMENT_METHOD_LABELS } from '../../pages/kasir/types'
import { toReceiptPrintData, type Transaction } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ModalShell from '../global/ModalShell'
import { SendReceiptForm } from '../riwayat-transaksi/SendReceiptForm'
import { printReceipt } from '../../utils/printReceipt'

type KasirPaymentSuccessModalProps = {
  receipt: Transaction
  onClose: () => void
}

/** "Pembayaran Berhasil": transaction number, method and amount, with the receipt on the buyer's WhatsApp or on paper */
export function KasirPaymentSuccessModal({ receipt, onClose }: KasirPaymentSuccessModalProps) {
  const rows = [
    { label: 'No. Transaksi', value: receipt.number },
    { label: 'Metode Bayar', value: PAYMENT_METHOD_LABELS[receipt.method] },
    { label: 'Total Bayar', value: formatRupiahWithPrefix(receipt.total), highlight: true },
    ...(receipt.cashReceived === null
      ? []
      : [
          { label: 'Uang Diterima', value: formatRupiahWithPrefix(receipt.cashReceived) },
          { label: 'Kembalian', value: formatRupiahWithPrefix(receipt.cashReceived - receipt.total), highlight: true },
        ]),
  ]

  return (
    <ModalShell open onClose={onClose}>
      <div className="flex flex-col items-center p-8 text-center leading-[1.4]">
        <span className="flex size-16 items-center justify-center rounded-full bg-[#e6f7f0] text-[#1fa971]">
          <Check size={28} strokeWidth={2.5} />
        </span>
        <p className="mt-4 text-xl font-semibold text-[#20242d]">{receipt.isTest ? 'Pembayaran Tes Berhasil' : 'Pembayaran Berhasil'}</p>
        <p className="mt-1 text-sm text-[#8f99a7]">
          {receipt.isTest ? 'Tidak ada uang asli yang masuk, dan tidak dihitung sebagai penjualan' : 'Transaksi telah dicatat'}
        </p>

        <div className="mt-6 flex w-full flex-col gap-3 rounded-2xl bg-[#f7f8fc] p-4 text-[13px]">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3">
              <span className="shrink-0 text-[#8f99a7]">{row.label}</span>
              <span className={`min-w-0 text-right text-[13px] font-semibold break-all ${row.highlight ? 'text-[#4e5bd6]' : 'text-[#20242d]'}`}>{row.value}</span>
            </div>
          ))}
        </div>

        {receipt.statusNote && (
          <p role="alert" className="mt-4 w-full rounded-lg border border-[#fed07a] bg-[#fff6e6] px-3 py-2 text-left text-xs leading-[1.4] text-[#7a4f00]">
            {receipt.statusNote}. Cek stoknya di menu Produk.
          </p>
        )}

        <SendReceiptForm transactionId={receipt.id} className="mt-5" />

        <div className="mt-6 flex w-full gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-9 flex-1 rounded-xl border border-[#4e5bd6] bg-[#fdfeff] text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={() => printReceipt(toReceiptPrintData(receipt))}
            className="h-9 flex-1 rounded-xl bg-[#4e5bd6] text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0]"
          >
            Cetak Struk
          </button>
        </div>
      </div>
    </ModalShell>
  )
}
