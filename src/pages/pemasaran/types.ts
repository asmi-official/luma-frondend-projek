import type { FlexParam } from '../../api/flexParams'

/** A platform content can be posted to (flex_params type SOCIAL_PLATFORMS: Instagram, Facebook, TikTok) */
export type SocialPlatform = Pick<FlexParam, 'id' | 'value_param' | 'description' | 'icon' | 'color_icon' | 'color_bg_icon' | 'photo_url'>

/** A platform as listed by GET /marketing-social-accounts/platforms, with what Luma can do with it right now */
export type SocialPlatformOption = SocialPlatform & {
  /** "Hubungkan" opens the platform's own sign-in page (OAuth); otherwise accounts are added with a token or manually */
  can_connect: boolean
  /** Luma can post to it by itself; otherwise content is prepared for a manual upload */
  can_auto_post: boolean
}

/** connected = posts go out by itself, expired = needs connecting again, error = the platform refused */
export type SocialAccountStatus = 'connected' | 'expired' | 'error'

/** api = posted by Luma through the platform's API; manual = Luma prepares it, the owner uploads it */
export type PublishMode = 'api' | 'manual'

/** One account to post content to (marketing_social_accounts). A business can have many per platform */
export type SocialAccount = {
  id: string
  /** flex_params id of the platform (type SOCIAL_PLATFORMS) */
  platform_id: string
  platform: SocialPlatform | null
  account_name: string
  username: string | null
  avatar_url: string | null
  publish_mode: PublishMode
  status: SocialAccountStatus
  last_error: string | null
  /** false = skipped when posting automatically, but kept */
  is_active: boolean
  token_expires_at: string | null
  last_checked_at: string | null
  created_at: string
  created_by: string
  updated_at: string
}

export const SOCIAL_ACCOUNT_STATUSES: Record<SocialAccountStatus, { label: string; bg: string; border: string; text: string }> = {
  connected: { label: 'Terhubung', bg: '#e7f4ec', border: '#c8e9d4', text: '#149042' },
  expired: { label: 'Hubungkan Ulang', bg: '#fff5e5', border: '#ffe2b8', text: '#cb7b00' },
  error: { label: 'Bermasalah', bg: '#fdedef', border: '#f2c7ce', text: '#c83e50' },
}

/** Shown instead of the connection status while an account is switched off */
export const INACTIVE_ACCOUNT_BADGE = { label: 'Nonaktif', bg: '#f5f6f7', border: '#d9dde2', text: '#8a929b' }

export const PUBLISH_MODES: Record<PublishMode, string> = {
  api: 'Otomatis',
  manual: 'Unggah Manual',
}
