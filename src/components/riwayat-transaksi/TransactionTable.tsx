import { Eye } from 'lucide-react'
import { countItems, summarizeLines, type Transaction } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ListItemCard from '../global/ListItemCard'
import { PaymentMethodChip, TransactionStatusBadge } from './TransactionParts'

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })

type TransactionTableProps = {
  rows: Transaction[]
  onView: (transaction: Transaction) => void
}

const EMPTY_MESSAGE = 'Tidak ada transaksi yang cocok dengan filter'

/** Sales with their time, items, branch, cashier, payment method, total and status */
export function TransactionTable(props: TransactionTableProps) {
  return (
    <>
      <div className="w-full xl:hidden">
        <TransactionCards {...props} />
      </div>
      <div className="hidden w-full xl:block">
        <TransactionRows {...props} />
      </div>
    </>
  )
}

/** Phones and tablets: one card per sale (1 column, 2 from sm) */
function TransactionCards({ rows, onView }: TransactionTableProps) {
  if (rows.length === 0) {
    return <p className="rounded-xl border border-[#ebedf1] bg-white py-14 text-center text-sm text-[#8f99a7]">{EMPTY_MESSAGE}</p>
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {rows.map((transaction) => {
        const isCancelled = transaction.status !== 'paid'
        return (
          <ListItemCard
            key={transaction.id}
            heading={transaction.id}
            badge={<TransactionStatusBadge status={transaction.status} />}
            onView={() => onView(transaction)}
            viewLabel={`Lihat detail ${transaction.id}`}
            fields={[
              { label: 'Waktu', value: `${formatDate(transaction.paidAt)}, ${formatTime(transaction.paidAt)}` },
              { label: 'Kasir', value: transaction.cashier },
              { label: 'Metode', value: <PaymentMethodChip method={transaction.method} /> },
              {
                label: 'Total',
                value: (
                  <span className={`text-sm font-semibold ${isCancelled ? 'text-[#8f99a7] line-through' : 'text-[#20242d]'}`}>
                    {formatRupiahWithPrefix(transaction.total)}
                  </span>
                ),
              },
            ]}
          >
            <span className="truncate text-sm leading-[1.4] font-semibold text-[#20242d]">{summarizeLines(transaction.lines)}</span>
            <span className="text-xs leading-[1.4] text-[#8f99a7]">{countItems(transaction.lines)} item</span>
          </ListItemCard>
        )
      })}
    </div>
  )
}

/** Wide screens: the table; the branch column only from 2xl, since it is not filled yet */
function TransactionRows({ rows, onView }: TransactionTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#ebedf1] bg-white">
      <div className="flex min-w-[920px] flex-col 2xl:min-w-[1060px]">
        <div className="flex h-[41px] w-full items-center gap-3 border-b border-[#ebedf1] bg-[#fafafb] px-4 text-xs leading-[1.4] font-medium whitespace-nowrap text-[#797c81]">
          <p className="w-[88px] shrink-0">Tanggal</p>
          <p className="w-[136px] shrink-0">No. Transaksi</p>
          <p className="min-w-[160px] flex-1">Item</p>
          <p className="hidden w-[120px] shrink-0 2xl:block">Cabang</p>
          <p className="w-[80px] shrink-0">Kasir</p>
          <p className="w-[92px] shrink-0">Metode</p>
          <p className="w-[110px] shrink-0 text-right">Total</p>
          <p className="w-[92px] shrink-0">Status</p>
          <p className="w-10 shrink-0 text-center">Aksi</p>
        </div>

        {rows.length === 0 && <p className="w-full py-14 text-center text-sm text-[#8f99a7]">{EMPTY_MESSAGE}</p>}

        {rows.map((transaction, i) => {
          const isCancelled = transaction.status !== 'paid'
          return (
            <div
              key={transaction.id}
              className={`flex min-h-[60px] w-full items-center gap-3 px-4 py-2.5 text-[13px] leading-[1.4] ${i % 2 ? 'bg-[#fafafb]' : 'bg-white'}`}
            >
              <div className="flex w-[88px] shrink-0 flex-col">
                <span className="whitespace-nowrap text-[#20242d]">{formatDate(transaction.paidAt)}</span>
                <span className="text-xs text-[#8f99a7]">{formatTime(transaction.paidAt)}</span>
              </div>
              <button
                type="button"
                onClick={() => onView(transaction)}
                className="w-[136px] shrink-0 truncate text-left font-medium whitespace-nowrap text-[#4e5bd6] hover:underline"
              >
                {transaction.id}
              </button>
              <div className="flex min-w-[160px] flex-1 flex-col">
                <span className="truncate text-[#20242d]" title={summarizeLines(transaction.lines)}>
                  {summarizeLines(transaction.lines)}
                </span>
                <span className="text-xs text-[#8f99a7]">{countItems(transaction.lines)} item</span>
              </div>
              <span className="hidden w-[120px] shrink-0 truncate text-[#6a7789] 2xl:block">{transaction.branch}</span>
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
