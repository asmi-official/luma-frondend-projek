import type { SocialAccount } from '../../pages/pemasaran/types'

/** Until when Luma may post: a date only when the access really runs out and nobody renews it */
export function accessValidUntil(account: SocialAccount) {
  if (account.publish_mode !== 'api') return '-'
  // e.g. TikTok: the access lasts a day but Luma renews it every day by itself
  if (account.auto_renew) return 'Diperpanjang otomatis'
  // e.g. a Facebook Page: the access never runs out unless it is revoked
  if (!account.token_expires_at) return 'Tanpa batas'
  return new Date(account.token_expires_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
