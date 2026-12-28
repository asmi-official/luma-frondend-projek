import type { MarketingPublication, TikTokPostOptions, TikTokPrivacy } from '../../../pages/pemasaran/types'
import { isUploaded } from '../contentLabels'

export const PRIVACY_LABELS: Record<TikTokPrivacy, string> = {
  PUBLIC_TO_EVERYONE: 'Semua orang',
  MUTUAL_FOLLOW_FRIENDS: 'Teman',
  FOLLOWER_OF_CREATOR: 'Pengikut',
  SELF_ONLY: 'Hanya saya',
}

/** privacy_level stays empty and every choice off until the owner picks: TikTok forbids defaults here */
export type TikTokFormValues = Omit<TikTokPostOptions, 'privacy_level'> & { privacy_level: TikTokPrivacy | ''; is_promotion: boolean }

export const initialTikTokValues = ({ content, tiktok_settings: saved }: MarketingPublication): TikTokFormValues => ({
  title: saved?.title ?? content?.caption ?? '',
  privacy_level: saved?.privacy_level ?? '',
  allow_comment: saved?.allow_comment ?? false,
  allow_duet: saved?.allow_duet ?? false,
  allow_stitch: saved?.allow_stitch ?? false,
  own_brand: saved?.own_brand ?? false,
  branded_content: saved?.branded_content ?? false,
  is_promotion: Boolean(saved?.own_brand || saved?.branded_content),
  // Luma knows its AI made this one, so the honest label starts on
  ai_generated: saved?.ai_generated ?? (content !== null && !isUploaded(content)),
})

/** Why this cannot be posted yet, or null */
export const tiktokFormProblem = (values: TikTokFormValues, durationSec: number | null, maxDurationSec: number | null): string | null => {
  if (durationSec !== null && maxDurationSec !== null && durationSec > maxDurationSec) {
    return `Video ini ${durationSec} detik, sedangkan akun TikTok ini hanya menerima sampai ${maxDurationSec} detik.`
  }
  if (!values.privacy_level) return 'Pilih dulu siapa yang bisa melihat postingan ini.'
  if (values.is_promotion && !values.own_brand && !values.branded_content) {
    return 'Pilih apakah konten ini mempromosikan usahamu, pihak lain, atau keduanya.'
  }
  if (values.is_promotion && values.branded_content && values.privacy_level === 'SELF_ONLY') {
    return 'Konten kerja sama berbayar tidak bisa diposting sebagai Hanya saya.'
  }
  return null
}

export const toTikTokOptions = ({ is_promotion, privacy_level, ...values }: TikTokFormValues): TikTokPostOptions => ({
  ...values,
  privacy_level: privacy_level as TikTokPrivacy,
  own_brand: is_promotion && values.own_brand,
  branded_content: is_promotion && values.branded_content,
})
