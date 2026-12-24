import { describe, expect, it } from 'vitest'
import { isSameList, mergePages } from './usePagedQuery'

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

describe('isSameList', () => {
  it('ignores the page and page size only', () => {
    expect(isSameList(['x', { page: 1, limit: 20, q: 'a' }], ['x', { page: 5, limit: 50, q: 'a' }])).toBe(true)
    expect(isSameList(['x', { page: 1, limit: 20, q: 'a' }], ['x', { page: 1, limit: 20, q: 'b' }])).toBe(false)
  })
})
