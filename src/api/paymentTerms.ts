/** full = paid before the work starts; deposit = a part up front (DP); tempo = the goods first, paid afterwards */
export type PaymentTerm = 'full' | 'deposit' | 'tempo'

/** When the rest after a deposit is paid */
export type BalanceDue = 'before_shipping' | 'after_delivery'

/** How a Sales Order or Purchase Order is paid */
export type PaymentTerms = {
  payment_term: PaymentTerm
  deposit_amount: string | null
  balance_due: BalanceDue | null
  /** Days after all goods were received */
  tempo_days: number | null
  /** YYYY-MM-DD; null until all goods were received */
  due_date: string | null
}

/** One line of the payment schedule: money that came in, or what is still to be paid */
export type Installment = {
  label: string
  amount: number
  paid_at?: string | null
  due_date: string | null
  /** When it has to be paid while there is no date yet */
  due_note: string | null
}

export type PaymentTermsPayload = {
  payment_term: PaymentTerm
  deposit_amount?: number
  balance_due?: BalanceDue
  tempo_days?: number
  /** Sales Order only: whether the deposit goes back when the customer calls it off */
  deposit_refundable?: boolean
}

/** The bill of an order, after what was cut by returns */
export type Bill = {
  payable: number
  remaining: number
  /** What is asked for now: the rest of the deposit first, then everything */
  due_now: number
  schedule: Installment[]
}
