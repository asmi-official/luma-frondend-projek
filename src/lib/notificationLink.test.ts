import { describe, expect, it } from 'vitest'
import type { AppNotification } from '../api/notification'
import { getNotificationPath } from './notificationLink'

const notification = (values: Partial<AppNotification>): AppNotification => ({
  id: 'n1',
  type: 'PAYMENT_SUCCESS',
  title: '',
  message: '',
  menu: 'Riwayat Transaksi',
  reference_id: 'r1',
  company_id: null,
  company: null,
  is_read: false,
  details: null,
  created_at: '',
  ...values,
})

describe('getNotificationPath', () => {
  it('opens the thing itself on the page of its menu', () => {
    expect(getNotificationPath(notification({}))).toBe('/riwayat-transaksi?detail=r1')
    expect(getNotificationPath(notification({ type: 'SHIFT_DIFFERENCE' }))).toBe('/riwayat-transaksi/tutup-kasir?detail=r1')
  })

  it('opens the report of a copy, not the source branch it refers to', () => {
    expect(getNotificationPath(notification({ type: 'PRODUCT_COPY_SKIPPED', menu: 'Produk' }))).toMatch(/\?salinan=n1$/)
    expect(getNotificationPath(notification({ type: 'PRODUCT_COPY_RUNNING', menu: 'Produk' }))).not.toContain('?')
  })

  it('opens the feedback report, or only its page for a notification sent before the id was stored', () => {
    const feedback = { type: 'FEEDBACK_STATUS' as const, menu: 'Bantuan & Feedback' }
    expect(getNotificationPath(notification({ ...feedback, details: { feedback_id: 'f1' } }))).toMatch(/\?detail=f1$/)
    expect(getNotificationPath(notification(feedback))).not.toContain('?')
  })

  it('opens promos and agreements in the menu of the debit notes', () => {
    const menu = 'Debit & Credit Note'
    expect(getNotificationPath(notification({ type: 'TRADE_PROMO_APPROVED', menu }))).toBe('/debit-credit-note?promo=r1')
    expect(getNotificationPath(notification({ type: 'SUPPLIER_AGREEMENT_APPROVED', menu }))).toBe('/debit-credit-note?kesepakatan=r1')
  })

  it('has no link for an unknown menu', () => {
    expect(getNotificationPath(notification({ menu: 'Lain' }))).toBeNull()
  })
})
