import type { Agreement, SupplierAgreement } from '../../api/supplierAgreement'
import { formatMoney, formatRupiahWithPrefix } from '../../utils/currency'
import { toIsoDate } from '../../utils/period'
import { formatQuantity } from '../../utils/quantity'
import { formatPeriod, promoPills } from '../trade-promo/promoText'

/** The same words for a promo, a price and a cost. "Aktif" is a promo that needs no supplier */
export function agreementPills({ status, supplier_name, starts_on, ends_on }: Pick<Agreement, 'status' | 'supplier_name' | 'starts_on' | 'ends_on'>, today = toIsoDate(new Date())) {
  const period = status !== 'active' ? null : starts_on > today ? 'upcoming' : ends_on < today ? 'ended' : 'running'
  const [agreed, when] = promoPills({ status, funded_by: supplier_name ? 'supplier' : 'self', period, starts_on })
  return when ? [agreed, period === 'ended' ? { ...when, label: 'Masanya selesai' } : when] : [agreed]
}

export function formatClaimable({ claimable }: Pick<Agreement, 'claimable'>) {
  if (!claimable || claimable.amount <= 0) return '-'
  return claimable.quantity === null ? formatRupiahWithPrefix(claimable.amount) : `${formatQuantity(claimable.quantity)} ${claimable.unit}`
}

/** A cost is billed from an expense, so how much is not known before */
export const canClaim = ({ type, status, claimable }: Pick<Agreement, 'type' | 'status' | 'claimable'>) => (type === 'cost' ? status === 'active' : (claimable?.amount ?? 0) > 0)

export const describeLimit = (max_amount: number | null) => (max_amount === null ? 'Ditanggung semua' : `Paling banyak ${formatRupiahWithPrefix(max_amount)} per PO`)

/** Everything that was agreed */
export function describeAgreement({ kind, prices, name, max_amount, supplier_name, starts_on, ends_on }: SupplierAgreement): [string, string][] {
  const terms = (prices ?? []).map(({ name: goods, price, unit, pack_unit, pack_size }): [string, string] => [
    goods,
    pack_unit && pack_size ? `${formatMoney(price * pack_size)} per ${pack_unit}, isi ${formatQuantity(pack_size)} ${unit}` : `${formatMoney(price)} per ${unit}`,
  ])
  return [['Supplier', supplier_name], ...(kind === 'price' ? terms : [['Biaya', name], ['Yang ditanggung', describeLimit(max_amount)]] as [string, string][]), ['Berlaku', formatPeriod(starts_on, ends_on)]]
}
