import type { ContentMediaType, StoryTemplate } from '../../pages/pemasaran/types'

/** Slides the AI can make in one carousel; every slide costs image quota */
export const SLIDE_COUNTS = [3, 4, 5]

/** What a content is: an image, slides, a Story, or a video with its length, story template, on-screen text and backsound */
export type MediaChoice = {
  mediaType: ContentMediaType
  slideCount: number
  duration: number
  storyTemplate: StoryTemplate
  withTextOverlay: boolean
  withMusic: boolean
}

export const DEFAULT_MEDIA_CHOICE: MediaChoice = {
  mediaType: 'image',
  slideCount: 3,
  duration: 30,
  storyTemplate: 'product_showcase',
  withTextOverlay: true,
  withMusic: true,
}

/** API fields of a media choice (null where it does not apply to the type) */
export const mediaChoicePayload = (choice: MediaChoice) => ({
  media_type: choice.mediaType,
  slide_count: choice.mediaType === 'carousel' ? choice.slideCount : null,
  duration_sec: choice.mediaType === 'video' ? choice.duration : null,
  story_template: choice.mediaType === 'video' ? choice.storyTemplate : null,
  with_text_overlay: choice.withTextOverlay,
  with_music: choice.withMusic,
})
