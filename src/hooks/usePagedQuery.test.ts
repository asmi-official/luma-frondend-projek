import { describe, expect, it } from 'vitest'
import { mergePages } from './usePagedQuery'

const page = (number: number, ids: string[]) => ({ data: ids.map((id) => ({ id })), meta: { page: number, total: 5, total_pages: 3 } })

describe('mergePages', () => {
  it('joins the loaded pages, each row once', () => {
    const merged = mergePages([page(1, ['a', 'b']), page(2, ['b', 'c'])])
    expect(merged?.data.map((row) => row.id)).toEqual(['a', 'b', 'c'])
    expect(merged?.meta.page).toBe(2)
  })

  it('stops at a page that is still loading', () => {
    expect(mergePages([page(1, ['a']), undefined, page(3, ['e'])])?.data).toEqual([{ id: 'a' }])
    expect(mergePages([undefined])).toBeUndefined()
  })
})
