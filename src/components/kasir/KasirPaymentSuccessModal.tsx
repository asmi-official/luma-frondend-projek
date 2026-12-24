import { Check } from 'lucide-react'
import { getUnitPrice, PAYMENT_METHOD_RECEIPT_LABELS, type KasirReceipt } from '../../pages/kasir/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ModalShell from '../global/ModalShell'
import { printReceipt } from '../../utils/printReceipt'

type KasirPaymentSuccessModalProps = {
  receipt: KasirReceipt
  onClose: () => void
}

/** "Pembayaran Berhasil": transaction number, method and amount, with the option to print the receipt */
export function KasirPaymentSuccessModal({ receipt, onClose }: KasirPaymentSuccessModalProps) {
  const rows = [
    { label: 'No. Transaksi', value: receipt.transactionNo },
    { label: 'Metode Bayar', value: PAYMENT_METHOD_RECEIPT_LABELS[receipt.method] },
    { label: 'Total Bayar', value: formatRupiahWithPrefix(receipt.total), highlight: true },
  ]

  return (
    <ModalShell open onClose={onClose}>
      <div className="flex flex-col items-center p-8 text-center leading-[1.4]">
        <span className="flex size-16 items-center justify-center rounded-full bg-[#e6f7f0] text-[#1fa971]">
          <Check size={28} strokeWidth={2.5} />
        </span>
        <p className="mt-4 text-xl font-semibold text-[#20242d]">Pembayaran Berhasil</p>
        <p className="mt-1 text-sm text-[#8f99a7]">Transaksi telah dicatat</p>

        <div className="mt-6 flex w-full flex-col gap-3 rounded-2xl bg-[#f7f8fc] p-5 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3">
              <span className="text-[#8f99a7]">{row.label}</span>
              <span className={`font-semibold ${row.highlight ? 'text-[#4e5bd6]' : 'text-[#20242d]'}`}>{row.value}</span>
            </div>
          ))}
        </div>

        {receipt.warning && (
          <p role="alert" className="mt-4 w-full rounded-lg border border-[#fed07a] bg-[#fff6e6] px-3 py-2 text-left text-xs leading-[1.4] text-[#7a4f00]">
            {receipt.warning}
          </p>
        )}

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
            onClick={() =>
              printReceipt({
                transactionNo: receipt.transactionNo,
                paidAt: receipt.paidAt,
                methodLabel: PAYMENT_METHOD_RECEIPT_LABELS[receipt.method],
                lines: receipt.items.map((item) => ({ name: item.product.name, quantity: item.quantity, unitPrice: getUnitPrice(item) })),
                subtotal: receipt.subtotal,
                tax: receipt.tax,
                total: receipt.total,
              })
            }
            className="h-9 flex-1 rounded-xl bg-[#4e5bd6] text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0]"
          >
            Cetak Struk
          </button>
        </div>
      </div>
    </ModalShell>
  )
}
