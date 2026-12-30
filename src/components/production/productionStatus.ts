import type { MaterialPlan, Production, ProductionStatus } from '../../api/production'
import { routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM } from '../../lib/notificationLink'
import { formatNumber } from '../../utils/currency'
import type { StatusPillTone } from '../global/StatusPill'
import type { OrderLine } from '../purchase-order/purchaseOrderForm'

export const PRODUCTION_STATUS: Record<ProductionStatus, { label: string; tone: StatusPillTone }> = {
  running: { label: 'Dikerjakan', tone: 'amber' },
  done: { label: 'Selesai', tone: 'green' },
  cancelled: { label: 'Dibatalkan', tone: 'red' },
}

export const productionPath = (id: string) => `${routeByLabel.Produksi}?${DETAIL_PARAM}=${id}`

/** "196 botol", or "-" while it is not done */
export const describeResult = ({ result_quantity, unit }: Pick<Production, 'result_quantity' | 'unit'>) => (result_quantity === null ? '-' : `${formatNumber(result_quantity)} ${unit}`)

/** The materials to buy before the production can start. A purchase order counts in two decimals, so they are rounded up */
export const toMissingLines = ({ materials }: Pick<MaterialPlan, 'materials'>): OrderLine[] =>
  materials.filter(({ short }) => short > 0).map(({ name, unit, short }) => ({ name, unit, quantity: Math.ceil(Number((short * 100).toFixed(4))) / 100, price: null }))
