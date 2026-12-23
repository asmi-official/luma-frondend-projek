import { CircleAlert, Printer, Receipt } from 'lucide-react'
import { PAYMENT_METHOD_RECEIPT_LABELS } from '../../pages/kasir/types'
import { countItems, toReceiptPrintData, type Transaction } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { printReceipt } from '../../utils/printReceipt'
import DrawerPanel from '../global/DrawerPanel'
import ProductThumbnail from '../global/ProductThumbnail'
import { PaymentMethodChip, TransactionStatusBadge } from './TransactionParts'

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

type TransactionDetailDrawerProps = {
  transaction: Transaction | null
  onClose: () => void
}

/** One sale: where and how it was paid, the items, the totals, and the receipt to print again */
export function TransactionDetailDrawer({ transaction, onClose }: TransactionDetailDrawerProps) {
  const isPaid = transaction?.status === 'paid'

  return (
    <DrawerPanel
      open={Boolean(transaction)}
      onClose={onClose}
      title="Detail Transaksi"
      description={transaction && `${transaction.id} · ${formatDateTime(transaction.paidAt)}`}
      footer={
        transaction && (
          <>
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => printReceipt(toReceiptPrintData(transaction))}
              disabled={!isPaid}
              title={isPaid ? undefined : 'Struk hanya untuk transaksi lunas'}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:cursor-not-allowed disabled:bg-[#e6e8ed] disabled:text-[#bbbdc2]"
            >
              <Printer size={16} />
              Cetak Struk
            </button>
          </>
        )
      }
    >
      {transaction && (
        <div className="flex flex-col gap-6 p-4 sm:p-6">
          {transaction.statusNote && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-[1.4] ${
                transaction.status === 'void' ? 'border-[#f2c7ce] bg-[#fdedef] text-[#a72131]' : 'border-[#f1d8c5] bg-[#fff4e8] text-[#8a5a3c]'
              }`}
            >
              <CircleAlert size={16} className="mt-px shrink-0" />
              <span>
                <span className="font-semibold">{transaction.status === 'void' ? 'Transaksi dibatalkan' : 'Transaksi di-refund'}</span> —{' '}
                {transaction.statusNote}. Nominalnya tidak dihitung dalam total penjualan.
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#ebedf1] bg-[#fafafb] p-4 text-xs leading-[1.4]">
            <div className="flex flex-col items-start gap-1">
              <p className="text-[10px] text-[#6a7789]">Status</p>
              <TransactionStatusBadge status={transaction.status} />
            </div>
            <div className="flex flex-col items-start gap-1">
              <p className="text-[10px] text-[#6a7789]">Metode Bayar</p>
              <PaymentMethodChip method={transaction.method} />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-[10px] text-[#6a7789]">Cabang</p>
              <p className="font-medium text-[#20242d]">{transaction.branch}</p>
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-[10px] text-[#6a7789]">Kasir</p>
              <p className="font-medium text-[#20242d]">{transaction.cashier}</p>
            </div>
          </div>

          <section className="flex flex-col gap-3">
            <h3 className="flex items-center gap-2 text-sm leading-[1.4] font-semibold text-[#20242d]">
              <Receipt size={16} className="text-[#6a7789]" />
              Item Pesanan
              <span className="text-xs font-normal text-[#8f99a7]">({countItems(transaction.lines)} item)</span>
            </h3>
            <div className="flex flex-col gap-2">
              {transaction.lines.map((line) => (
                <div key={line.name} className="flex items-center gap-3 rounded-xl bg-[#f7f8fc] px-3 py-2.5">
                  <ProductThumbnail src={null} className="size-9 rounded-lg" placeholderClassName="bg-white" iconSize={16} />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="truncate text-[13px] leading-[16.25px] font-semibold text-[#20242d]">{line.name}</p>
                    <p className="text-xs leading-[15px] text-[#8f99a7]">
                      {line.quantity} × {formatRupiahWithPrefix(line.unitPrice)}
                    </p>
                  </div>
                  <p className="shrink-0 text-[13px] font-semibold text-[#20242d]">{formatRupiahWithPrefix(line.quantity * line.unitPrice)}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-sm leading-[1.4]">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[#8f99a7]">Subtotal</span>
                <span className="text-[#20242d]">{formatRupiahWithPrefix(transaction.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8f99a7]">PPN 10%</span>
                <span className="text-[#20242d]">{formatRupiahWithPrefix(transaction.tax)}</span>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-dashed border-[#e4e6ed] pt-3 text-base font-semibold">
              <span className="text-[#20242d]">Total</span>
              <span className={isPaid ? 'text-[#4e5bd6]' : 'text-[#8f99a7] line-through'}>{formatRupiahWithPrefix(transaction.total)}</span>
            </div>
            <p className="text-xs text-[#8f99a7]">Dibayar dengan {PAYMENT_METHOD_RECEIPT_LABELS[transaction.method]}</p>
          </section>
        </div>
      )}
    </DrawerPanel>
  )
}
