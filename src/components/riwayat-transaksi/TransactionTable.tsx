import { Eye } from 'lucide-react'
import { countItems, summarizeLines, type Transaction } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { PaymentMethodChip, TransactionStatusBadge } from './TransactionParts'

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })

type TransactionTableProps = {
  rows: Transaction[]
  onView: (transaction: Transaction) => void
}

/** Sales with their time, items, branch, cashier, payment method, total and status */
export function TransactionTable({ rows, onView }: TransactionTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#ebedf1] bg-white">
      <div className="flex min-w-[1140px] flex-col">
        <div className="flex h-[41px] w-full items-center gap-4 border-b border-[#ebedf1] bg-[#fafafb] px-4 text-xs leading-[1.4] font-medium whitespace-nowrap text-[#797c81]">
          <p className="w-[96px] shrink-0">Tanggal</p>
          <p className="w-[150px] shrink-0">No. Transaksi</p>
          <p className="min-w-[200px] flex-1">Item</p>
          <p className="w-[150px] shrink-0">Cabang</p>
          <p className="w-[80px] shrink-0">Kasir</p>
          <p className="w-[92px] shrink-0">Metode</p>
          <p className="w-[110px] shrink-0 text-right">Total</p>
          <p className="w-[92px] shrink-0">Status</p>
          <p className="w-10 shrink-0 text-center">Aksi</p>
        </div>

        {rows.length === 0 && <p className="w-full py-14 text-center text-sm text-[#8f99a7]">Tidak ada transaksi yang cocok dengan filter</p>}

        {rows.map((transaction, i) => {
          const isCancelled = transaction.status !== 'paid'
          return (
            <div
              key={transaction.id}
              className={`flex min-h-[60px] w-full items-center gap-4 px-4 py-2.5 text-[13px] leading-[1.4] ${i % 2 ? 'bg-[#fafafb]' : 'bg-white'}`}
            >
              <div className="flex w-[96px] shrink-0 flex-col">
                <span className="whitespace-nowrap text-[#20242d]">{formatDate(transaction.paidAt)}</span>
                <span className="text-xs text-[#8f99a7]">{formatTime(transaction.paidAt)}</span>
              </div>
              <button
                type="button"
                onClick={() => onView(transaction)}
                className="w-[150px] shrink-0 text-left font-medium whitespace-nowrap text-[#4e5bd6] hover:underline"
              >
                {transaction.id}
              </button>
              <div className="flex min-w-[200px] flex-1 flex-col">
                <span className="truncate text-[#20242d]" title={summarizeLines(transaction.lines)}>
                  {summarizeLines(transaction.lines)}
                </span>
                <span className="text-xs text-[#8f99a7]">{countItems(transaction.lines)} item</span>
              </div>
              <span className="w-[150px] shrink-0 truncate text-[#6a7789]">{transaction.branch}</span>
              <span className="w-[80px] shrink-0 truncate text-[#6a7789]">{transaction.cashier}</span>
              <span className="w-[92px] shrink-0">
                <PaymentMethodChip method={transaction.method} />
              </span>
              <span
                className={`w-[110px] shrink-0 text-right font-semibold whitespace-nowrap ${isCancelled ? 'text-[#8f99a7] line-through' : 'text-[#20242d]'}`}
              >
                {formatRupiahWithPrefix(transaction.total)}
              </span>
              <span className="w-[92px] shrink-0">
                <TransactionStatusBadge status={transaction.status} />
              </span>
              <span className="flex w-10 shrink-0 justify-center">
                <button
                  type="button"
                  onClick={() => onView(transaction)}
                  aria-label={`Lihat detail ${transaction.id}`}
                  className="flex size-8 items-center justify-center rounded-lg border border-[#ebedf1] bg-white text-[#6a7789] hover:bg-[#f7f8fc]"
                >
                  <Eye size={16} />
                </button>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
