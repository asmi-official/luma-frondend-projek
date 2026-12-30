/** API guide for developers outside Luma, open without a login */
export const API_DOCS_PATH = '/dokumentasi-api'

/** A branch's menu for its customers, opened from the printed QR code without a login */
export const CUSTOMER_MENU_PATH = '/menu/:branchId'

/** A customer's order and its invoice, open to anyone with the link */
export const CUSTOMER_ORDER_PATH = '/pesanan/:orderId'

export const customerOrderPath = (orderId: string) => `/pesanan/${orderId}`

/** The bill of a Sales Order, open to anyone with the link because the customer may have no account */
export const SALES_INVOICE_PATH = '/tagihan/:orderId'

export const salesInvoicePath = (orderId: string) => `/tagihan/${orderId}`

export const salesInvoiceUrl = (orderId: string) => `${window.location.origin}${salesInvoicePath(orderId)}`

/** A delivery note, where the customer sends the photo of the signed paper */
export const DELIVERY_NOTE_PATH = '/surat-jalan/:deliveryId'

export const deliveryNotePath = (deliveryId: string) => `/surat-jalan/${deliveryId}`

export const deliveryNoteUrl = (deliveryId: string) => `${window.location.origin}${deliveryNotePath(deliveryId)}`

/** Where a customer or supplier agrees to a return; the API sends this address to their WhatsApp, so it must not change */
export const RETURN_APPROVAL_PATH = '/persetujuan/:returnId'

export const returnApprovalUrl = (returnId: string) => `${window.location.origin}/persetujuan/${returnId}`

/** A purchase order, where the supplier agrees to it or asks for a change; the API sends this address on WhatsApp */
export const SUPPLIER_ORDER_PATH = '/pesanan-supplier/:orderId'

export const supplierOrderUrl = (orderId: string) => `${window.location.origin}/pesanan-supplier/${orderId}`

/** Proof of a transfer, where the supplier says whether the money arrived; the API sends this address on WhatsApp */
export const SUPPLIER_PAYMENT_PATH = '/bukti-bayar/:paymentId'

export const supplierPaymentUrl = (paymentId: string) => `${window.location.origin}/bukti-bayar/${paymentId}`

/** A promo its supplier pays for, where they agree to it and follow who used it; the API sends this address on WhatsApp */
export const SUPPLIER_PROMO_PATH = '/promo-supplier/:promoId'

export const supplierPromoUrl = (promoId: string) => `${window.location.origin}/promo-supplier/${promoId}`

/** A price or cost a supplier agrees to; the API sends this address on WhatsApp */
export const SUPPLIER_AGREEMENT_PATH = '/kesepakatan-supplier/:agreementId'

export const supplierAgreementUrl = (agreementId: string) => `${window.location.origin}/kesepakatan-supplier/${agreementId}`

/** A debit note, where the supplier agrees to the claim and pays it; the API sends this address on WhatsApp */
export const SUPPLIER_DEBIT_NOTE_PATH = '/klaim-supplier/:noteId'

export const supplierDebitNoteUrl = (noteId: string) => `${window.location.origin}/klaim-supplier/${noteId}`

/** A credit note, where the customer agrees to money off; the API sends this address on WhatsApp */
export const CUSTOMER_CREDIT_PATH = '/credit-note/:noteId'

export const customerCreditUrl = (noteId: string) => `${window.location.origin}/credit-note/${noteId}`

/** What the QR code on a document opens; the API prints this address, so it must not change */
export const DOCUMENT_CHECK_PATH = '/cek/:kind/:code'

export const customerMenuPath = (branchId: string) => `/menu/${branchId}`

/** Uses the branch id, which never changes, so a printed QR code stays valid when the branch is renamed */
export const customerMenuUrl = (branchId: string) => `${window.location.origin}${customerMenuPath(branchId)}`

/**
 * Online shop for bulk orders. The fixed pages stand next to /toko/<id>, which cannot clash because a shop's id is a uuid.
 * A shop and the cart open without a login; the rest belongs to the buyer's account.
 */
export const BUYER_HOME_PATH = '/toko'
export const SHOP_PATH = '/toko/:shopId'
export const CART_PATH = '/toko/keranjang'
export const BUYER_ORDERS_PATH = '/toko/pesanan'
export const BUYER_ORDER_PATH = '/toko/pesanan/:orderId'
export const BUYER_ACCOUNT_PATH = '/toko/akun'
export const BUYER_LOGIN_PATH = '/toko/masuk'
export const BUYER_REGISTER_PATH = '/toko/daftar'

export const shopPath = (shopId: string) => `/toko/${shopId}`
export const cartPath = (shopId: string) => `${CART_PATH}?toko=${shopId}`
export const buyerOrderPath = (orderId: string) => `${BUYER_ORDERS_PATH}/${orderId}`

/** The link a supplier shares; uses the head office's id, which never changes */
export const shopUrl = (shopId: string) => `${window.location.origin}${shopPath(shopId)}`

/** Meta and TikTok open these three without a login when they review Luma, so their addresses must not change */
export const PRIVACY_PATH = '/kebijakan-privasi'
export const TERMS_PATH = '/syarat-ketentuan'
export const DATA_DELETION_PATH = '/hapus-data'
