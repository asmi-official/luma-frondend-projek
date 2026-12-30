import type { OrderPromo, PromoHold } from '../../api/salesOrder'
import type { ClaimState, PromoForm, PromoGoods, PromoUsage, TradePromo, TradePromoDetail } from '../../api/tradePromo'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime, formatShortMonthDate } from '../../utils/date'
import { toIsoDate } from '../../utils/period'
import { formatQuantity } from '../../utils/quantity'
import type { StatusPillTone } from '../global/StatusPill'

type Pill = { label: string; tone: StatusPillTone }

const STATUS: Record<TradePromo['status'], Pill> = {
  draft: { label: 'Draf', tone: 'gray' },
  waiting_owner: { label: 'Menunggu Owner', tone: 'amber' },
  proposed: { label: 'Menunggu Supplier', tone: 'amber' },
  revising: { label: 'Minta Diubah', tone: 'red' },
  active: { label: 'Resmi', tone: 'green' },
  stopped: { label: 'Dihentikan', tone: 'gray' },
  cancelled: { label: 'Dibatalkan', tone: 'red' },
}

/** Whether it is agreed, and for an agreed one also whether it runs today */
export function promoPills({ status, funded_by, period, starts_on }: Pick<TradePromo, 'status' | 'funded_by' | 'period' | 'starts_on'>): Pill[] {
  // Nobody else has to agree to a promo the business pays for itself
  const agreed = status === 'active' && funded_by === 'self' ? { ...STATUS.active, label: 'Aktif' } : STATUS[status]
  if (period === 'upcoming') return [agreed, { label: `Mulai ${formatShortMonthDate(starts_on)}`, tone: 'purple' }]
  if (period === 'ended') return [agreed, { label: 'Masa promo selesai', tone: 'gray' }]
  return [agreed]
}

/** "1 sampai 31 Jan 2027": what both dates share is written once */
export function formatPeriod(starts_on: string, ends_on: string) {
  const [start, end] = [starts_on, ends_on].map(formatShortMonthDate)
  if (start === end) return end
  const [day, month, year] = start.split(' ')
  const [, endMonth, endYear] = end.split(' ')
  if (year !== endYear) return `${start} sampai ${end}`
  return `${month === endMonth ? day : `${day} ${month}`} sampai ${end}`
}

type Measured = { form: PromoForm; free_product: Pick<PromoGoods, 'unit'> | null }

/** What a promo gives is counted in rupiah, or in free products */
export const formatBenefit = ({ form, free_product }: Measured, value: number) => (form === 'goods' ? `${formatQuantity(value)} ${free_product?.unit ?? ''}` : formatRupiahWithPrefix(value))

export const describeBudget = (promo: Measured & Pick<TradePromo, 'budget'>) => (promo.budget === null ? 'Tanpa batas' : formatBenefit(promo, promo.budget))

/** Everything that was agreed, as the letter has it */
export function describePromo(promo: TradePromo): [string, string][] {
  const { form, products, min_quantity, funded_by, supplier_name, value, free_product, starts_on, ends_on, claim_until, customers, max_per_customer } = promo
  const isGoods = form === 'goods'
  const rows: [string, string | false | null][] = [
    ['Ditanggung', funded_by === 'self' ? 'Kita sendiri' : supplier_name],
    ['Barang', products.map(({ name }) => name).join(', ')],
    [isGoods ? 'Bonus' : 'Untuk customer', promo.benefit],
    ['Syarat', !isGoods && min_quantity > 1 && `Minimal ${formatQuantity(min_quantity)} ${products[0].unit} per SO`],
    ['Berlaku', formatPeriod(starts_on, ends_on)],
    [isGoods ? 'Limit barang gratis' : 'Limit uang', describeBudget(promo)],
    ['Maksimal per customer', max_per_customer !== null && formatBenefit(promo, max_per_customer)],
    ['Kalau diganti uang', isGoods && funded_by === 'supplier' && `${formatRupiahWithPrefix(value)} per ${free_product!.unit}`],
    ['Boleh untuk', customers ? customers.map(({ name }) => name).join(', ') : 'Semua customer'],
    ['Batas klaim', claim_until && formatShortMonthDate(claim_until)],
  ]
  return rows.flatMap(([label, text]): [string, string][] => (text ? [[label, text]] : []))
}

export const usedBenefit = ({ form }: Pick<TradePromo, 'form'>, usage: PromoUsage) => (form === 'goods' ? usage.covered_quantity : usage.covered_amount)
export const claimedBenefit = ({ form }: Pick<TradePromo, 'form'>, { claim }: PromoUsage) => (form === 'goods' ? claim.quantity : claim.amount)

/** Nothing is left to claim once the last day the supplier agreed to is over */
export const claimableUsages = ({ claim_until, usages }: Pick<TradePromoDetail, 'claim_until' | 'usages'>, today = toIsoDate(new Date())) =>
  claim_until && claim_until >= today ? usages.filter(({ claim }) => claim.state === 'ready') : []

export const sumClaims = (promo: Pick<TradePromo, 'form'>, usages: PromoUsage[]) => usages.reduce((sum, usage) => sum + claimedBenefit(promo, usage), 0)

/** Who pays for the promo of an order, for the seller only */
export function describeOrderPromo({ name, promo_no, funded_by, supplier_name, given_amount, covered_amount }: OrderPromo) {
  if (funded_by === 'self') return `${name} (${promo_no}), ditanggung sendiri`
  const own = given_amount - covered_amount
  return `${name} (${promo_no}), ditanggung ${supplier_name}${own > 0 ? `, ${formatRupiahWithPrefix(own)} ditanggung sendiri` : ''}`
}

/** For the seller */
export const describeHold = ({ until, is_lapsed }: PromoHold) =>
  is_lapsed ? 'Sudah lepas karena 24 jam belum dibayar. Kalau masih tersisa, customer tetap bisa membayar harga promonya' : `Ditahan sampai ${formatDateTime(until)}`

/** Whether an order can be claimed, and why not */
export const CLAIM_STATE: Record<ClaimState, Pill> = {
  ready: { label: 'Diterima', tone: 'green' },
  claimed: { label: 'Sudah diklaim', tone: 'purple' },
  undelivered: { label: 'Belum diterima', tone: 'gray' },
  returning: { label: 'Return belum selesai', tone: 'amber' },
  waiting: { label: 'Belum diterima penjual', tone: 'amber' },
  lapsed: { label: 'Belum dibayar, jatah lepas', tone: 'gray' },
  empty: { label: 'Tidak ada klaim', tone: 'gray' },
  cancelled: { label: 'SO batal', tone: 'red' },
}
