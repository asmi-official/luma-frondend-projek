import { describe, expect, it } from 'vitest'
import { routeByLabel } from '../../lib/menuAccess'
import { findTopics, GUIDE_GROUPS, topicIdOfPage } from './guide'

const topics = GUIDE_GROUPS.flatMap((group) => group.topics)
const idsOf = (groups: typeof GUIDE_GROUPS) => groups.flatMap((group) => group.topics.map((topic) => topic.id))

describe('guide topics', () => {
  it('have unique ids and only name menus that exist', () => {
    expect(new Set(topics.map((topic) => topic.id)).size).toBe(topics.length)
    const labels = topics.flatMap(({ menu, alsoFor = [] }) => [...(menu ? [menu] : []), ...alsoFor])
    expect(labels.filter((label) => !routeByLabel[label])).toEqual([])
  })

  it('close every bold mark', () => {
    const texts = topics.flatMap((topic) => topic.sections.flatMap(({ steps = [], points = [], note = '' }) => [...steps, ...points, note]))
    expect(texts.filter((text) => text.split('**').length % 2 === 0)).toEqual([])
  })

  it('show an employee only what their role can open', () => {
    const ids = idsOf(findTopics(['Kasir']))
    expect(ids).toEqual(['pilih-cabang', 'akun', 'kasir', 'bantuan'])
  })

  it('find a topic by the words inside it', () => {
    expect(idsOf(findTopics(null, 'limit'))).toContain('chat-ai')
    expect(idsOf(findTopics(null, 'uang laci'))).toEqual(['mulai', 'kasir'])
    expect(findTopics(null, 'zzz')).toEqual([])
  })

  it('open from the page they are about', () => {
    expect(topicIdOfPage(null, '/luma-ai/ai-connect')).toBe('ai-connect')
    expect(topicIdOfPage(null, '/pemasaran/jadwal')).toBe('pemasaran')
    expect(topicIdOfPage(['Kasir'], '/kasir')).toBe('kasir')
    expect(topicIdOfPage(null, '/profil')).toBeUndefined()
  })
})
