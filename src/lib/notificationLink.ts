import type { AppNotification, NotificationType } from '../api/notification'
import { routeByLabel, SHIFT_REPORT_PATH } from './menuAccess'

/** Address parameter with the id of the row whose detail opens, e.g. /riwayat-transaksi?detail=... */
export const DETAIL_PARAM = 'detail'

/** Opens the tab of the purchase returns in the menu Return */
export const RETURN_TYPE_PARAM = 'jenis'
export const PURCHASE_TYPE = 'pembelian'

/** Opens the copy form with the report of a copy to other branches; its id is the id of the notification */
export const COPY_PARAM = 'salinan'

const isCopy = (type: NotificationType) => type.startsWith('PRODUCT_COPY_') || type.startsWith('CATEGORY_COPY_')

function getDetailParam({ id, type, reference_id, details }: AppNotification): [string, string | null | undefined] {
  // While it runs there is no report yet; the page itself shows how far it is
  if (isCopy(type)) return [COPY_PARAM, type.endsWith('_RUNNING') ? null : id]
  // Its reference is a row of the status history, not the report itself
  if (type === 'FEEDBACK_STATUS') return [DETAIL_PARAM, details?.feedback_id]
  return [DETAIL_PARAM, reference_id]
}

/** Where "Lihat Detail" leads: the page of the menu, with the thing itself opened. Null for a menu this version does not know. */
export function getNotificationPath(notification: AppNotification): string | null {
  const page = notification.type === 'SHIFT_DIFFERENCE' ? SHIFT_REPORT_PATH : routeByLabel[notification.menu]
  if (!page) return null
  const [name, id] = getDetailParam(notification)
  if (!id) return page
  const tab = notification.details?.return_type === 'purchase' ? `${RETURN_TYPE_PARAM}=${PURCHASE_TYPE}&` : ''
  return `${page}?${tab}${name}=${id}`
}
