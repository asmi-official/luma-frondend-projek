export type GuideSection = {
  title: string
  /** Numbered steps. **Bold** marks what is written on the screen. */
  steps?: string[]
  /** Plain points, for facts without an order */
  points?: string[]
  note?: string
}

export type GuideTopic = {
  /** Used in the address (?topik=), so keep it once released */
  id: string
  title: string
  summary: string
  /** Menu this topic is about (key of routeByLabel): sets who may read it and where its button goes. Empty = everyone */
  menu?: string
  /** Other menus whose page opens this topic */
  alsoFor?: string[]
  /** Only the Owner can do this */
  ownerOnly?: boolean
  sections: GuideSection[]
}

export type GuideGroup = { title: string; topics: GuideTopic[] }
