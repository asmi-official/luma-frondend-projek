import { canOpenMenu, isPathInside, routeByLabel } from '../../lib/menuAccess'
import { AI_TOPICS } from './topics/ai'
import { BUSINESS_TOPICS } from './topics/business'
import { MANAGEMENT_TOPICS } from './topics/management'
import { SELLING_TOPICS } from './topics/selling'
import { START_TOPICS } from './topics/start'
import type { GuideGroup, GuideTopic } from './types'

/** Written into the app, so it opens while the AI is at its limit or not connected */
export const GUIDE_GROUPS: GuideGroup[] = [
  { title: 'Mulai', topics: START_TOPICS },
  { title: 'Jualan', topics: SELLING_TOPICS },
  { title: 'Bisnis', topics: BUSINESS_TOPICS },
  { title: 'Luma AI', topics: AI_TOPICS },
  { title: 'Pengelolaan', topics: MANAGEMENT_TOPICS },
]

export const guidePath = (topicId?: string) => (topicId ? `${routeByLabel.Panduan}?topik=${topicId}` : routeByLabel.Panduan)

const menusOf = ({ menu, alsoFor = [] }: GuideTopic) => (menu ? [menu, ...alsoFor] : [])

const searchText = ({ title, summary, sections }: GuideTopic) =>
  [title, summary, ...sections.flatMap((section) => [section.title, ...(section.steps ?? []), ...(section.points ?? []), section.note ?? ''])]
    .join(' ')
    .replaceAll('**', '')
    .toLowerCase()

/** Topics the user can act on and that contain every searched word. `menus` null = every menu (Owner). */
export function findTopics(menus: string[] | null, search = ''): GuideGroup[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const canRead = (topic: GuideTopic) => {
    if (topic.ownerOnly && menus !== null) return false
    const labels = menusOf(topic)
    return labels.length === 0 || labels.some((label) => canOpenMenu(menus, label))
  }
  return GUIDE_GROUPS.map((group) => ({
    ...group,
    topics: group.topics.filter((topic) => canRead(topic) && words.every((word) => searchText(topic).includes(word))),
  })).filter((group) => group.topics.length > 0)
}

/** The topic about the page that is open, for the help button in the top bar */
export function topicIdOfPage(menus: string[] | null, pathname: string): string | undefined {
  const topics = findTopics(menus).flatMap((group) => group.topics)
  return topics.find((topic) => menusOf(topic).some((label) => isPathInside(pathname, routeByLabel[label])))?.id
}
