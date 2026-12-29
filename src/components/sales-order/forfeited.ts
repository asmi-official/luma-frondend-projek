import type { CancelledSide, SalesOrder } from '../../api/salesOrder'

type DepositState = Pick<SalesOrder, 'deposit_amount' | 'deposit_refundable'> & { bill: Pick<SalesOrder['bill'], 'transferred'> }

/** What the customer loses: never more than the deposit, and nothing when the seller calls it off */
export const forfeitedOf = ({ deposit_amount, deposit_refundable, bill }: DepositState, side: CancelledSide | null) =>
  side === 'customer' && !deposit_refundable ? Math.min(bill.transferred, Number(deposit_amount ?? 0)) : 0
