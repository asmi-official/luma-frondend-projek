/** API guide for developers outside Luma, open without a login */
export const API_DOCS_PATH = '/dokumentasi-api'

/** A branch's menu for its customers, opened from the printed QR code without a login */
export const CUSTOMER_MENU_PATH = '/menu/:branchId'

/** A customer's order and its invoice, open to anyone with the link */
export const CUSTOMER_ORDER_PATH = '/pesanan/:orderId'

export const customerOrderPath = (orderId: string) => `/pesanan/${orderId}`

/** Uses the branch id, which never changes, so a printed QR code stays valid when the branch is renamed */
export const customerMenuUrl = (branchId: string) => `${window.location.origin}/menu/${branchId}`

/** Meta and TikTok open these three without a login when they review Luma, so their addresses must not change */
export const PRIVACY_PATH = '/kebijakan-privasi'
export const TERMS_PATH = '/syarat-ketentuan'
export const DATA_DELETION_PATH = '/hapus-data'
