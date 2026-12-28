import { MARKETING_CONTENT_STATUSES, PUBLICATION_STATUSES, postsAutomatically, type MarketingPublication } from '../../../pages/pemasaran/types'

/** Status filter of the Tayang tab; "failed" also covers content the AI could not make or that was rejected */
export type PublicationFilter = 'all' | 'scheduled' | 'published' | 'failed' | 'skipped' | 'manual'

export const PUBLICATION_FILTERS: { key: PublicationFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'scheduled', label: 'Terjadwal' },
  { key: 'published', label: 'Tayang' },
  { key: 'failed', label: 'Gagal / Error' },
  { key: 'skipped', label: 'Dilewati' },
  { key: 'manual', label: 'Unggah Manual' },
]

export const publicationBucket = (publication: MarketingPublication): Exclude<PublicationFilter, 'all'> => {
  const contentStatus = publication.content?.status
  if (publication.status === 'failed' || (publication.status === 'pending' && (contentStatus === 'failed' || contentStatus === 'rejected'))) {
    return 'failed'
  }
  if (publication.status === 'pending' || publication.status === 'publishing') return 'scheduled'
  return publication.status === 'cancelled' ? 'skipped' : publication.status
}

/** finished publications can be removed from the list; waiting ones are cancelled instead */
const DELETABLE_STATUSES: MarketingPublication['status'][] = ['published', 'failed', 'skipped', 'cancelled', 'manual']
export const isDeletable = (publication: MarketingPublication) => DELETABLE_STATUSES.includes(publication.status)

export type Badge = { label: string; bg: string; border: string; text: string }

/** a manual account's publication waits for its content to be approved; an automatic one does not */
export const isAutomatic = (publication: MarketingPublication) => publication.account !== null && postsAutomatically(publication.account)

const EDITABLE_STATUSES: MarketingPublication['status'][] = ['pending', 'failed', 'skipped']

/** TikTok posts need the owner's own choices first; only possible once the content is finished */
export const canSetUpTikTok = (publication: MarketingPublication) =>
  isAutomatic(publication) &&
  publication.account?.platform?.value_param.toLowerCase() === 'tiktok' &&
  EDITABLE_STATUSES.includes(publication.status) &&
  Boolean(publication.content?.result_url)

export const isTikTokApproved = (publication: MarketingPublication) =>
  publication.tiktok_settings !== null && publication.tiktok_settings.media_url === publication.content?.result_url

/** A pending publication shows how far its content is: being made, waiting for approval (manual accounts), or ready */
export function publicationBadge(publication: MarketingPublication): Badge {
  if (publication.status !== 'pending' || !publication.content) return PUBLICATION_STATUSES[publication.status]
  const content = MARKETING_CONTENT_STATUSES[publication.content.status]
  if (canSetUpTikTok(publication) && !isTikTokApproved(publication)) return { ...MARKETING_CONTENT_STATUSES.draft, label: 'Perlu Diatur' }
  switch (publication.content.status) {
    case 'approved':
      return PUBLICATION_STATUSES.pending
    case 'draft':
      return isAutomatic(publication) ? PUBLICATION_STATUSES.pending : { ...content, label: 'Menunggu Persetujuan' }
    case 'failed':
      return { ...content, label: 'Konten Gagal Dibuat' }
    case 'rejected':
      return { ...content, label: 'Konten Ditolak' }
    case 'queued':
      if (publication.content.is_manual) return { ...MARKETING_CONTENT_STATUSES.draft, label: 'Menunggu Gambarmu' }
      return { ...content, label: 'Konten Sedang Dibuat' }
    default:
      return { ...content, label: 'Konten Sedang Dibuat' }
  }
}
