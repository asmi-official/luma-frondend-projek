import type { MarketingContent } from '../../pages/pemasaran/types'

/** Uploaded by the business itself: no brief, category or AI request */
export const isUploaded = (content: Pick<MarketingContent, 'brief_id'>) => content.brief_id === null

export const contentTitle = (content: MarketingContent) =>
  `${isUploaded(content) ? 'Unggahan sendiri' : (content.brief?.brand_name ?? 'Konten')} · ${content.platform?.value_param ?? '-'}`

export const contentSubtitle = (content: MarketingContent) =>
  [content.format?.description ?? content.format?.value_param, isUploaded(content) ? null : (content.category?.value_param ?? '-')].filter(Boolean).join(' · ')

/** The picture that stands for a content in lists: a frame of a video, the first slide, or the image */
export const contentCover = (content: Pick<MarketingContent, 'media_type' | 'thumbnail_url' | 'result_url'>) =>
  content.media_type === 'video' ? content.thumbnail_url : content.result_url
