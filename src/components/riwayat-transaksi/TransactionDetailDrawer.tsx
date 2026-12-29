import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Printer, Receipt, RefreshCw } from 'lucide-react'
import { checkPayment, TRANSACTIONS_QUERY_KEY } from '../../api/transaction'
import { PRODUCTS_QUERY_KEY } from '../../api/product'
import { useAccess } from '../../hooks/useAccess'
import { getApiErrorMessage } from '../../lib/apiError'
import { canOpenMenu } from '../../lib/menuAccess'
import { PAYMENT_METHOD_LABELS } from '../../pages/kasir/types'
import { countItems, toReceiptPrintData, type Transaction } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { printReceipt } from '../../utils/printReceipt'
import DrawerPanel from '../global/DrawerPanel'
import ProductThumbnail from '../global/ProductThumbnail'
import { OrderTotals } from '../kasir/OrderTotals'
import { CustomerCard } from './CustomerCard'
import { PaymentProofCard } from './PaymentProofCard'
import { RefundTransaction } from './RefundTransaction'
import { SendReceiptForm } from './SendReceiptForm'
import { PaymentMethodChip, TransactionStatusBadge } from './TransactionParts'
import { RefundByReturn, TransactionReturns } from './TransactionReturns'
import { UsedMaterials } from './UsedMaterials'
import { VaDetails } from './VaDetails'
import MenuLink from '../global/MenuLink'

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

/** A sale cancelled by a return stays in the report of the day it was paid, so that day does not change afterwards */
const voidNote = ({ returnOrderId }: Transaction) => (returnOrderId ? ' Penjualannya dikurangi di tanggal uangnya kembali.' : ' Nominalnya tidak dihitung dalam total penjualan.')

/** The money of a Sales Order goes back through Return. Only a second payment for the same order is cancelled here */
function GiveBack({ transaction, onRefunded }: { transaction: Transaction; onRefunded: (transaction: Transaction) => void }) {
  const isDouble = transaction.statusNote?.startsWith('Pembayaran ganda')
  if (transaction.salesOrderId && !isDouble) return <RefundByReturn salesOrderId={transaction.salesOrderId} />
  return <RefundTransaction transaction={transaction} onRefunded={onRefunded} />
}

type TransactionDetailDrawerProps = {
  transaction: Transaction | null
  onClose: () => void
  /** The payment was checked again, or the sale was cancelled */
  onUpdated: (transaction: Transaction) => void
}

/** One sale: where and how it was paid, the items, the totals, and the receipt to print again */
export function TransactionDetailDrawer({ transaction, onClose, onUpdated }: TransactionDetailDrawerProps) {
  const queryClient = useQueryClient()
  // Order Customer opens this drawer too, for employees who may not refund
  const { menus } = useAccess()
  const check = useMutation({
    mutationFn: checkPayment,
    onSuccess: (latest) => {
      void queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
      onUpdated(latest)
    },
  })
  const isPaid = transaction?.status === 'paid'
  const isPending = transaction?.status === 'pending'
  const isVoid = transaction?.status === 'cancelled' || transaction?.status === 'refunded'
  const canSeeMaterials = canOpenMenu(menus, 'Inventory') && transaction?.lines.some(({ madeToOrder }) => madeToOrder)
  const checkError = check.isError && check.variables === transaction?.id ? getApiErrorMessage(check.error) : null

  return (
    <DrawerPanel
      open={Boolean(transaction)}
      onClose={onClose}
      title="Detail Transaksi"
      description={transaction && `${transaction.number} · ${formatDateTime(transaction.date)}`}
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
            {isPending ? (
              <button
                type="button"
                onClick={() => check.mutate(transaction.id)}
                disabled={check.isPending}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:opacity-60"
              >
                <RefreshCw size={16} className={check.isPending ? 'animate-spin' : ''} />
                Cek Pembayaran
              </button>
            ) : (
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
            )}
          </>
        )
      }
    >
      {transaction && (
        <div className="flex flex-col gap-6 p-4 sm:p-6">
          {(transaction.statusNote || isPending || checkError) && (
            <div
              role={checkError ? 'alert' : undefined}
              className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-[1.4] ${
                transaction.status === 'cancelled' || checkError
                  ? 'border-[#f2c7ce] bg-[#fdedef] text-[#a72131]'
                  : 'border-[#f1d8c5] bg-[#fff4e8] text-[#8a5a3c]'
              }`}
            >
              <CircleAlert size={16} className="mt-px shrink-0" />
              <span>
                {checkError ??
                  (isPending
                    ? 'Uangnya belum diterima Midtrans. Statusnya diperbarui otomatis setelah pelanggan membayar atau batas waktunya habis.'
                    : `${transaction.refund ? `Dibatalkan ${transaction.refund.by}, ${formatDateTime(transaction.refund.date)}. Alasan: ` : ''}${transaction.statusNote}.${isVoid ? voidNote(transaction) : ''}`)}
                {!checkError && !isPending && !isVoid && (
                  <>
                    {' '}
                    Cek stoknya di <MenuLink menu="Produk" />.
                  </>
                )}
              </span>
            </div>
          )}

          {isPending && transaction.proof?.provider === 'MIDTRANS' && transaction.proof.bank && transaction.proof.va_number && (
            <VaDetails
              bank={transaction.proof.bank}
              vaNumber={transaction.proof.va_number}
              billerCode={transaction.proof.biller_code}
            />
          )}

          <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#ebedf1] bg-[#fafafb] p-4 text-xs leading-[1.4]">
            <div className="flex flex-col items-start gap-1">
              <p className="text-[10px] text-[#6a7789]">Status</p>
              <TransactionStatusBadge status={transaction.status} isTest={transaction.isTest} />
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
            <div className="flex flex-col gap-1">
              <p className="text-[10px] text-[#6a7789]">Asal Transaksi</p>
              <p className="font-medium text-[#20242d]">{transaction.source}</p>
            </div>
          </div>

          {transaction.customer && <CustomerCard transaction={transaction} customer={transaction.customer} />}

          <section className="flex flex-col gap-3">
            <h3 className="flex items-center gap-2 text-sm leading-[1.4] font-semibold text-[#20242d]">
              <Receipt size={16} className="text-[#6a7789]" />
              Item Pesanan
              <span className="text-xs font-normal text-[#8f99a7]">({countItems(transaction.lines)} item)</span>
            </h3>
            <div className="flex flex-col gap-2">
              {transaction.lines.map((line) => (
                <div key={line.id} className="flex items-center gap-3 rounded-xl bg-[#f7f8fc] px-3 py-2.5">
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
            <OrderTotals
              subtotal={transaction.subtotal}
              discount={transaction.discount}
              taxRate={transaction.taxRate}
              tax={transaction.tax}
              total={transaction.total}
              isVoid={isVoid}
            />
            <p className="text-xs text-[#8f99a7]">
              {isPaid ? 'Dibayar dengan' : 'Metode'} {PAYMENT_METHOD_LABELS[transaction.method]}
              {transaction.isTest && ' (tes di Midtrans Sandbox, tidak dihitung sebagai penjualan)'}
              {transaction.cashReceived !== null &&
                `. Diterima ${formatRupiahWithPrefix(transaction.cashReceived)}, kembalian ${formatRupiahWithPrefix(transaction.cashReceived - transaction.total)}`}
            </p>
          </section>

          {canSeeMaterials && <UsedMaterials transactionId={transaction.id} />}
          {isPaid && !transaction.customer && (
            <SendReceiptForm key={transaction.id} transactionId={transaction.id} className="rounded-xl border border-[#ebedf1] p-4" />
          )}
          {isPaid && transaction.proof && <PaymentProofCard proof={transaction.proof} />}
          {transaction.salesOrderId && !isPending && <TransactionReturns transaction={transaction} />}
          {isPaid && canOpenMenu(menus, 'Riwayat Transaksi') && <GiveBack key={transaction.id} transaction={transaction} onRefunded={onUpdated} />}
        </div>
      )}
    </DrawerPanel>
  )
}
