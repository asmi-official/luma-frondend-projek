import { useQuery } from '@tanstack/react-query'
import { Undo2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { transactionReturnsOptions } from '../../api/transaction'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM } from '../../lib/notificationLink'
import type { Transaction } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { CreateOrderReturn } from '../return/CreateReturn'
import { describeReturnItems } from '../return/returnStatus'
import { RefundTransaction } from './RefundTransaction'

const returnPath = (id: string) => `${routeByLabel.Return}?${DETAIL_PARAM}=${id}`

/** Money of a Sales Order that went back through a return, taken off what was paid */
export function TransactionReturns({ transaction }: { transaction: Transaction }) {
  const { data: returns = [] } = useQuery(transactionReturnsOptions(transaction.id))
  const { menus } = useAccess()
  if (returns.length === 0) return null
  const rest = transaction.total - returns.reduce((sum, { refund_amount }) => sum + Number(refund_amount), 0)
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <h3 className="text-sm font-semibold text-[#20242d]">Uang dikembalikan</h3>
      {returns.map((row) => (
        <div key={row.id} className="flex justify-between gap-3">
          <div className="min-w-0 break-words text-[#6a7789]">
            {canOpenMenu(menus, 'Return') ? <Link to={returnPath(row.id)} className="font-semibold text-[#4e5bd6]">{row.return_no}</Link> : row.return_no}
            <p>{describeReturnItems(row)}</p>
          </div>
          <span className="shrink-0 font-semibold text-[#d1293d]">- {formatRupiahWithPrefix(Number(row.refund_amount))}</span>
        </div>
      ))}
      <p className="flex justify-between gap-3 border-t border-dashed border-[#e4e6ed] pt-3 font-semibold text-[#20242d]">
        <span>Nilai sekarang</span>
        <span>{formatRupiahWithPrefix(rest)}</span>
      </p>
    </section>
  )
}

/** Takes the place of "Batalkan Transaksi": the customer agrees first, and the order follows by itself */
function RefundByReturn({ salesOrderId }: { salesOrderId: string }) {
  const { menus } = useAccess()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  if (!canOpenMenu(menus, 'Return')) return <p className="text-center text-xs leading-[1.5] text-[#6a7789]">Uang Sales Order dikembalikan lewat menu Return. Minta bantuan yang punya aksesnya.</p>
  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={() => setIsOpen(true)} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#f2c7ce] bg-white text-sm font-semibold text-[#d1293d] hover:bg-[#fdedef]">
        <Undo2 size={16} />
        Kembalikan Uang lewat Return
      </button>
      <p className="text-center text-xs leading-[1.5] text-[#6a7789]">Untuk barang yang tidak bisa dikirim. Transaksinya batal otomatis kalau semuanya dikembalikan.</p>
      {isOpen && <CreateOrderReturn orderId={salesOrderId} onClose={() => setIsOpen(false)} onCreated={({ id }) => navigate(returnPath(id))} />}
    </div>
  )
}

/** The money of a Sales Order goes back through Return. Only a second payment for the same order is cancelled here */
export function GiveBack({ transaction, onRefunded }: { transaction: Transaction; onRefunded: (transaction: Transaction) => void }) {
  const isDouble = transaction.statusNote?.startsWith('Pembayaran ganda')
  if (transaction.salesOrderId && !isDouble) return <RefundByReturn salesOrderId={transaction.salesOrderId} />
  return <RefundTransaction transaction={transaction} onRefunded={onRefunded} />
}
