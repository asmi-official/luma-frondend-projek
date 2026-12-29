import type { SalesOrder } from '../../api/salesOrder'
import MoneySummary from '../global/MoneySummary'
import { formatDay, remainingOf } from '../toko/orderStatus'

/** What came in so far of a bill that is not covered yet */
export const TransferSummary = ({ order }: { order: SalesOrder }) => (
  <MoneySummary
    rows={[['Tagihan', Number(order.total)], ...order.transfers.map(({ amount, created_at }): [string, number] => [`Sudah diterima, ${formatDay(created_at)}`, Number(amount)])]}
    total={['Sisa yang ditagih', remainingOf(order)]}
  />
)
