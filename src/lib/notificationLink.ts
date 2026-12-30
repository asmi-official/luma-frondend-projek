import type { AppNotification, NotificationType } from '../api/notification'
import { routeByLabel, SHIFT_REPORT_PATH } from './menuAccess'

/** Address parameter with the id of the row whose detail opens, e.g. /riwayat-transaksi?detail=... */
export const DETAIL_PARAM = 'detail'

/** Which tab of a page is open; for the menu Return the purchase returns */
export const TAB_PARAM = 'jenis'
export const PURCHASE_TYPE = 'pembelian'

/** Opens the tab of what is owed to suppliers in the menu Hutang Piutang */
export const PAYABLE_TYPE = 'hutang'

/** Opens one debit note in its menu */
export const debitNotePath = (id: string) => `${routeByLabel['Debit & Credit Note']}?${DETAIL_PARAM}=${id}`

/** Next to the debit notes in the same menu: the tab of the agreements, and one promo or agreement that is opened */
export const AGREEMENT_TYPE = 'kesepakatan'
export const PROMO_PARAM = 'promo'
export const AGREEMENT_PARAM = 'kesepakatan'

/** The tab of credit notes for customers, and one that is opened */
export const CREDIT_TYPE = 'credit-note'
export const CREDIT_PARAM = 'credit'

export const tradePromoPath = (id: string) => `${routeByLabel['Debit & Credit Note']}?${PROMO_PARAM}=${id}`

/** Opens the copy form with the report of a copy to other branches; its id is the id of the notification */
export const COPY_PARAM = 'salinan'

const isCopy = (type: NotificationType) => type.startsWith('PRODUCT_COPY_') || type.startsWith('CATEGORY_COPY_')

function getDetailParam({ id, type, reference_id, details }: AppNotification): [string, string | null | undefined] {
  // While it runs there is no report yet; the page itself shows how far it is
  if (isCopy(type)) return [COPY_PARAM, type.endsWith('_RUNNING') ? null : id]
  // Its reference is a row of the status history, not the report itself
  if (type === 'FEEDBACK_STATUS') return [DETAIL_PARAM, details?.feedback_id]
  if (type.startsWith('TRADE_PROMO_')) return [PROMO_PARAM, reference_id]
  if (type.startsWith('SUPPLIER_AGREEMENT_')) return [AGREEMENT_PARAM, reference_id]
  if (type.startsWith('CREDIT_NOTE_')) return [CREDIT_PARAM, reference_id]
  return [DETAIL_PARAM, reference_id]
}

/** Where "Lihat Detail" leads: the page of the menu, with the thing itself opened. Null for a menu this version does not know. */
export function getNotificationPath(notification: AppNotification): string | null {
  const page = notification.type === 'SHIFT_DIFFERENCE' ? SHIFT_REPORT_PATH : routeByLabel[notification.menu]
  if (!page) return null
  if (notification.type === 'PAYABLE_DUE') return `${page}?${TAB_PARAM}=${PAYABLE_TYPE}`
  const [name, id] = getDetailParam(notification)
  if (!id) return page
  const tab = notification.details?.return_type === 'purchase' ? `${TAB_PARAM}=${PURCHASE_TYPE}&` : ''
  return `${page}?${tab}${name}=${id}`
}
