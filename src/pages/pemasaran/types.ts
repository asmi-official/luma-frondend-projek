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
  /** Luma renews the access by itself before it runs out (e.g. TikTok), so its end date does not matter */
  auto_renew?: boolean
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

/**
 * Sent to the image AI: the real logo and product it must not redraw, and the brand's own posts whose style every
 * new image follows. Style references from elsewhere live in Pustaka Aset
 */
export type BriefAssetKind = 'logo' | 'foto_produk' | 'contoh_gaya'

export const BRIEF_ASSET_KINDS: Record<BriefAssetKind, string> = {
  logo: 'Logo',
  foto_produk: 'Foto Produk',
  contoh_gaya: 'Contoh Gaya',
}

/** An image of a brief: uploaded here, or the photo of a Luma product (product_id) */
export type MarketingBriefAsset = {
  id: string
  brief_id: string
  kind: BriefAssetKind
  name: string | null
  product_id: string | null
  file_id: string | null
  file_url: string
  position: number
  is_active: boolean
  created_at: string
}

/** What the AI reads before writing captions and making images or videos for one brand */
export type MarketingBrief = {
  id: string
  brand_name: string
  /** the brand, its products and what makes them better */
  description: string | null
  /** free text, e.g. "wanita 20-35, Jabodetabek" */
  target_audience: string | null
  /** hex, e.g. "#4e5bd6" */
  brand_colors: string[]
  hashtags: string[]
  /** notes for the AI: allowed claims, forbidden words, must mention... */
  notes: string | null
  /** goes up every time the brief's content changes */
  version: number
  /** false = kept, but not used by the AI */
  is_active: boolean
  assets: MarketingBriefAsset[]
  created_at: string
  created_by: string
  updated_at: string
  updated_by: string
}

/** A folder of the Pustaka Aset (images and videos the AI can copy the editing style from) */
export type MarketingAssetFolder = {
  id: string
  name: string
  /** active assets in the folder */
  asset_count: number
  created_at: string
  updated_at: string
}

export type MarketingAssetMediaType = 'image' | 'video'

/** One image or video in the Pustaka Aset */
export type MarketingAsset = {
  id: string
  folder_id: string
  name: string
  media_type: MarketingAssetMediaType
  mime_type: string
  file_url: string
  /** a frame of a video, made by the browser on upload: the preview, and what the AI sees as reference */
  thumbnail_url: string | null
  created_at: string
  created_by: string
}

/** A caption category (flex_params CONTENT_CATEGORIES). It steers the caption only, never the image */
export type ContentCategory = {
  id: string
  value_param: string
  /** guidance the AI follows when writing the caption */
  description: string | null
  /** null = built into Luma (shared by every business, read-only) */
  owner_id: string | null
  is_default: boolean
  active: boolean
}

/** queued/generating = the AI is working on it; draft = waiting for review */
export type MarketingContentStatus = 'queued' | 'generating' | 'draft' | 'approved' | 'rejected' | 'failed'

export const MARKETING_CONTENT_STATUSES: Record<MarketingContentStatus, { label: string; bg: string; border: string; text: string }> = {
  queued: { label: 'Antre', bg: '#f5f6f7', border: '#d9dde2', text: '#6a7789' },
  generating: { label: 'Sedang Dibuat', bg: '#edeffb', border: '#c9cef3', text: '#4e5bd6' },
  draft: { label: 'Perlu Ditinjau', bg: '#fff6e5', border: '#f6dca8', text: '#a65e00' },
  approved: { label: 'Disetujui', bg: '#e7f4ec', border: '#c8e9d4', text: '#149042' },
  rejected: { label: 'Ditolak', bg: '#fdedef', border: '#f2c7ce', text: '#c83e50' },
  failed: { label: 'Gagal', bg: '#fdedef', border: '#f2c7ce', text: '#c83e50' },
}

type ContentParam = { id: string; value_param: string; description: string | null } | null

/** image = one picture; video = AI clips of about 8 seconds (Veo through the business's Gemini account), joined */
/** carousel = 2 to 10 images people swipe through ("Slide"); story = one vertical image without a caption, gone after 24 hours */
export type ContentMediaType = 'image' | 'carousel' | 'story' | 'video'

/** One image of a carousel; url is null while the AI has not made it yet */
export type ContentSlide = { prompt: string | null; file_id: string | null; url: string | null }

/**
 * Video lengths: 30 to 60 seconds so every video follows the same full story. Made of ±10-second Veo clips, the last
 * one shorter (30 = 3 × 10, 45 = 4 × 10 + 5, 60 = 6 × 10); one quota video per clip
 */
export const VIDEO_DURATIONS = [30, 45, 60]

/** drama_dialog = short drama with recurring characters who talk; product_showcase = cinematic product shots with a narrator */
export type StoryTemplate = 'drama_dialog' | 'product_showcase'

export const STORY_TEMPLATES: Record<StoryTemplate, { label: string; hint: string }> = {
  drama_dialog: { label: 'Drama singkat (dialog)', hint: 'Tokoh berdialog: hook, masalah, produk, reaksi, ajakan beli' },
  product_showcase: { label: 'Showcase produk', hint: 'Sinematik produk tanpa tokoh, dengan narasi' },
}

export type ContentSceneStatus = 'pending' | 'generating' | 'done' | 'failed'

export const CONTENT_SCENE_STATUSES: Record<ContentSceneStatus, { label: string; bg: string; border: string; text: string }> = {
  pending: { label: 'Belum dibuat', bg: '#f5f6f7', border: '#d9dde2', text: '#6a7789' },
  generating: { label: 'Sedang dibuat', bg: '#edeffb', border: '#c9cef3', text: '#4e5bd6' },
  done: { label: 'Jadi', bg: '#e7f4ec', border: '#c8e9d4', text: '#149042' },
  failed: { label: 'Gagal', bg: '#fdedef', border: '#f2c7ce', text: '#c83e50' },
}

/** How loud the video's backsound is in a scene; changing it only re-joins the video (no AI quota) */
export type SceneMusicLevel = 'full' | 'soft' | 'none'

export const SCENE_MUSIC_LEVELS: Record<SceneMusicLevel, { label: string; hint: string }> = {
  full: { label: 'Musik penuh', hint: 'Tanpa ucapan: pembuka, close-up produk, ajakan beli' },
  soft: { label: 'Musik pelan', hint: 'Ada ucapan: musik di bawah suara supaya tetap jelas' },
  none: { label: 'Tanpa musik', hint: 'Hening untuk momen yang lebih kuat, mis. adegan sedih atau jeda dramatis' },
}

/** One scene (AI clip) of a video content; the clips are joined into the final video that gets posted */
export type MarketingContentScene = {
  id: string
  position: number
  /** its role in the story, e.g. "Hook", "Ajakan beli" */
  title: string
  duration_sec: number
  visual: string | null
  dialog: string | null
  /** KARAKTER, TEMAN, NARATOR, ... */
  speaker: string | null
  /** overlaid by the backend on the final video */
  on_screen_text: string | null
  /** the brief's product photo is given to the video AI */
  uses_product: boolean
  music_level: SceneMusicLevel
  status: ContentSceneStatus
  attempts: number
  clip_url: string | null
  error: string | null
  finished_at: string | null
}

/**
 * A promo image, carousel, Story or video: made by the AI from a brief (copying the editing style of the reference
 * assets), or finished images uploaded by the business (brief_id null)
 */
export type MarketingContent = {
  id: string
  brief_id: string | null
  brief_version: number | null
  brief: { id: string; brand_name: string; version: number } | null
  platform_id: string
  platform: ContentParam
  /** value_param = "widthxheight", e.g. "1080x1350" */
  format_id: string
  format: ContentParam
  category_id: string | null
  category: ContentParam | null
  /** the Owner's AI that makes it through Luma MCP; null = Luma's AI (or by hand) */
  maker: { id: string; name: string } | null
  /** the user uploads the images, made with any AI outside Luma */
  is_manual: boolean
  prompt: string
  /** the brand colors the image was made with (copied from the brief) */
  brand_colors: string[]
  status: MarketingContentStatus
  media_type: ContentMediaType
  /** carousel: how many slides it has */
  slide_count: number | null
  /** carousel: its slides in order (empty for the other types) */
  slides: ContentSlide[]
  /** video length in seconds (8, 16 or 24) */
  duration_sec: number | null
  /** video: a frame used as its preview */
  thumbnail_url: string | null
  story_template: StoryTemplate | null
  /** video: on-screen text of each scene is overlaid on the final video */
  with_text_overlay: boolean
  /** video: an AI-made instrumental backsound under the whole video, its level set per scene */
  with_music: boolean
  /** video: the backsound file (made once, reused when the video is joined again) */
  music_url: string | null
  /** video: characters & style pasted into every scene prompt so the look stays the same between clips */
  consistency_guide: { characters: Record<string, string>; style: string; call_to_action: string | null } | null
  /** video: its scenes in order (empty for images) */
  scenes?: MarketingContentScene[]
  /** the editing style the AI read from the references (without colors) */
  /** lessons from earlier posts that the AI applied; null when there is too little data */
  evaluation: string | null
  style_notes: string | null
  image_prompt: string | null
  image_model: string | null
  result_url: string | null
  caption: string | null
  error: string | null
  started_at: string | null
  finished_at: string | null
  reviewed_at: string | null
  reviewed_by: string | null
  references: { id: string; asset_id: string; position: number; asset: Pick<MarketingAsset, 'id' | 'name' | 'media_type' | 'file_url' | 'thumbnail_url'> | null }[]
  /** the schedule that made this content, and when it goes out */
  schedule_id: string | null
  schedule: { id: string; name: string; require_approval: boolean } | null
  scheduled_at: string | null
  /** the accounts it goes out to (cancelled ones left out) */
  publications: {
    id: string
    social_account_id: string
    scheduled_at: string
    status: PublicationStatus
    permalink: string | null
    error: string | null
    published_at: string | null
    account: Pick<SocialAccount, 'id' | 'account_name' | 'username' | 'avatar_url'> | null
  }[]
  created_at: string
  created_by: string
  updated_at: string
}

// ---------- jadwal tayang ----------

/** Platforms Luma posts to by itself (same list as the backend's marketing-publications/channels.ts) */
export const AUTO_POST_PLATFORMS = ['facebook', 'instagram', 'tiktok']

/**
 * Account set to Otomatis on a supported platform: its content is posted as soon as it is made, no approval.
 * Otherwise (Manual) the content waits for approval, then the owner uploads it by hand.
 */
export const postsAutomatically = (account: { publish_mode: PublishMode; platform?: { value_param: string } | null }) =>
  account.publish_mode === 'api' && AUTO_POST_PLATFORMS.includes(account.platform?.value_param.toLowerCase() ?? '')

/** once = on start_date only, daily = every day, weekly = on days_of_week. Times are WIB */
export type ScheduleRepeatType = 'once' | 'daily' | 'weekly'

export const SCHEDULE_REPEAT_TYPES: Record<ScheduleRepeatType, string> = {
  once: 'Sekali',
  daily: 'Setiap Hari',
  weekly: 'Mingguan',
}

/** 0 = Sunday ... 6 = Saturday, shown starting from Monday. "Min" reads like "minimum", so Sunday is "Mgg" */
export const WEEK_DAYS: { value: number; short: string; label: string }[] = [
  { value: 1, short: 'Sen', label: 'Senin' },
  { value: 2, short: 'Sel', label: 'Selasa' },
  { value: 3, short: 'Rab', label: 'Rabu' },
  { value: 4, short: 'Kam', label: 'Kamis' },
  { value: 5, short: 'Jum', label: 'Jumat' },
  { value: 6, short: 'Sab', label: 'Sabtu' },
  { value: 0, short: 'Mgg', label: 'Minggu' },
]

type ScheduleAccount = Pick<SocialAccount, 'id' | 'account_name' | 'username' | 'avatar_url' | 'platform_id' | 'publish_mode' | 'status' | 'is_active'> & {
  platform: SocialPlatform | null
}

/** Makes AI content by itself before each publish time, and posts it to the accounts allowed for it */
export type MarketingSchedule = {
  id: string
  name: string
  brief_id: string
  brief: { id: string; brand_name: string; brand_colors: string[]; is_active: boolean } | null
  /** they take turns, one per publishing day; usually just one */
  categories: NonNullable<ContentParam>[]
  /** what the contents are about; empty = the AI picks a new idea every time */
  theme: string | null
  media_type: ContentMediaType
  slide_count: number | null
  duration_sec: number | null
  story_template: StoryTemplate | null
  with_text_overlay: boolean
  with_music: boolean
  /** the contents of Monday to Sunday are made the Saturday before */
  prepare_weekly: boolean
  /** a Story on the same topic 30 minutes after each post, on Instagram and Facebook */
  with_story: boolean
  /** carousel: Facebook gets a single image */
  facebook_single_image: boolean
  /** the Owner's AI that makes it through Luma MCP; null = Luma's AI (or by hand) */
  maker: { id: string; name: string } | null
  /** the user uploads the images, made with any AI outside Luma */
  is_manual: boolean
  repeat_type: ScheduleRepeatType
  days_of_week: number[]
  /** "HH:MM" WIB */
  publish_times: string[]
  start_date: string
  end_date: string | null
  /** no longer used (always false): approval follows each account's publish mode */
  require_approval: boolean
  is_active: boolean
  accounts: { id: string; social_account_id: string; account: ScheduleAccount | null }[]
  references: { id: string; asset_id: string; position: number; asset: Pick<MarketingAsset, 'id' | 'name' | 'media_type' | 'file_url' | 'thumbnail_url'> | null }[]
  /** null = finished or stopped */
  next_publish_at: string | null
  created_at: string
  created_by: string
  updated_at: string
}

/**
 * Posting step of one publish time on one account. "pending" covers the content still being made or
 * waiting for approval: read the content's status for that.
 */
export type PublicationStatus = 'pending' | 'publishing' | 'published' | 'failed' | 'skipped' | 'cancelled' | 'manual'

export const PUBLICATION_STATUSES: Record<PublicationStatus, { label: string; bg: string; border: string; text: string }> = {
  pending: { label: 'Terjadwal', bg: '#edeffb', border: '#c9cef3', text: '#4e5bd6' },
  publishing: { label: 'Sedang Diposting', bg: '#edeffb', border: '#c9cef3', text: '#4e5bd6' },
  published: { label: 'Tayang', bg: '#e7f4ec', border: '#c8e9d4', text: '#149042' },
  failed: { label: 'Gagal', bg: '#fdedef', border: '#f2c7ce', text: '#c83e50' },
  skipped: { label: 'Dilewati', bg: '#f5f6f7', border: '#d9dde2', text: '#6a7789' },
  cancelled: { label: 'Dibatalkan', bg: '#f5f6f7', border: '#d9dde2', text: '#8a929b' },
  manual: { label: 'Unggah Manual', bg: '#fff6e5', border: '#f6dca8', text: '#a65e00' },
}

/** One publish time on one account, as listed in the Jadwal Tayang calendar */
export type MarketingPublication = {
  id: string
  /** null = made with Buat Konten (no schedule) */
  schedule_id: string | null
  schedule: { id: string; name: string; require_approval: boolean } | null
  content_id: string | null
  content: Pick<
    MarketingContent,
    'id' | 'brief_id' | 'status' | 'prompt' | 'media_type' | 'slides' | 'duration_sec' | 'result_url' | 'thumbnail_url' | 'caption' | 'error' | 'platform_id' | 'category_id' | 'is_manual'
  > | null
  social_account_id: string
  account: ScheduleAccount | null
  scheduled_at: string
  status: PublicationStatus
  external_post_id: string | null
  permalink: string | null
  error: string | null
  attempts: number
  published_at: string | null
  /** null = the owner has not chosen how this goes out on TikTok yet, so it will not be posted */
  tiktok_settings: TikTokSettings | null
}

export type TikTokPrivacy = 'PUBLIC_TO_EVERYONE' | 'MUTUAL_FOLLOW_FRIENDS' | 'FOLLOWER_OF_CREATOR' | 'SELF_ONLY'

/** What TikTok requires the owner to choose for every post */
export type TikTokPostOptions = {
  title: string
  privacy_level: TikTokPrivacy
  allow_comment: boolean
  allow_duet: boolean
  allow_stitch: boolean
  own_brand: boolean
  branded_content: boolean
  ai_generated: boolean
}

/** media_url is the file the owner approved; another file needs a new approval */
export type TikTokSettings = TikTokPostOptions & { media_url: string }

/** The TikTok account as it is right now, with what it allows */
export type TikTokCreator = {
  nickname: string
  username: string | null
  avatar_url: string | null
  privacy_options: TikTokPrivacy[]
  comment_disabled: boolean
  duet_disabled: boolean
  stitch_disabled: boolean
  max_duration_sec: number | null
}

// ---------- audiens ----------

export type AudienceDimension = 'age' | 'gender' | 'city' | 'country'

/** One group of people, largest first; percent is of everyone the platform knows this about */
export type AudienceShare = { label: string; value: number; percent: number }

export type AudienceDemographics = Partial<Record<AudienceDimension, AudienceShare[]>>

/**
 * too_small = the platform only tells who the audience is from 100 followers, need_permission = connect again,
 * empty = no data from the platform yet, pending = not read yet
 */
export type AudienceStatus = 'ready' | 'too_small' | 'need_permission' | 'empty' | 'pending' | 'disconnected' | 'unsupported'

/** The audience of one social media account. Reach, views and interactions are of the last 28 days */
export type AudienceAccount = Pick<SocialAccount, 'id' | 'account_name' | 'username' | 'avatar_url' | 'platform'> & {
  status: AudienceStatus
  can_refresh: boolean
  followers: number | null
  followers_change: number | null
  /** date the change is counted from */
  followers_since: string | null
  reach: number | null
  views: number | null
  interactions: number | null
  /** engaged = people who liked, commented, shared or saved (Instagram only) */
  demographics: { followers: AudienceDemographics; engaged: AudienceDemographics }
  updated_at: string | null
}

export type PostInsights = Partial<Record<'reach' | 'views' | 'likes' | 'comments' | 'shares' | 'saves' | 'interactions', number>>

/** A published post with its results; insights is null until the platform has numbers */
export type AudiencePost = {
  id: string
  social_account_id: string
  published_at: string | null
  permalink: string | null
  insights: PostInsights | null
  insights_at: string | null
  account: Pick<SocialAccount, 'id' | 'account_name' | 'platform'> | null
  content: Pick<MarketingContent, 'id' | 'media_type' | 'caption' | 'result_url' | 'thumbnail_url' | 'category'> | null
}
