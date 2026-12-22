import type { ContentMediaType, StoryTemplate } from '../../pages/pemasaran/types'

/** What a content is: an image, or a video with its length, story template, on-screen text and backsound */
export type MediaChoice = {
  mediaType: ContentMediaType
  duration: number
  storyTemplate: StoryTemplate
  withTextOverlay: boolean
  withMusic: boolean
}

export const DEFAULT_MEDIA_CHOICE: MediaChoice = { mediaType: 'image', duration: 30, storyTemplate: 'product_showcase', withTextOverlay: true, withMusic: true }

/** API fields of a media choice (video fields are null for an image) */
export const mediaChoicePayload = (choice: MediaChoice) => ({
  media_type: choice.mediaType,
  duration_sec: choice.mediaType === 'video' ? choice.duration : null,
  story_template: choice.mediaType === 'video' ? choice.storyTemplate : null,
  with_text_overlay: choice.withTextOverlay,
  with_music: choice.withMusic,
})
