import { describe, expect, it } from 'vitest'
import { pageNumbers } from './pageNumbers'

describe('pageNumbers', () => {
  it('shows every page of a short list', () => {
    expect(pageNumbers(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('shows the pages around the current one in a long list', () => {
    expect(pageNumbers(1, 20)).toEqual([1, 2, 3, 4, 5, null, 20])
    expect(pageNumbers(4, 20)).toEqual([1, 2, 3, 4, 5, null, 20])
    expect(pageNumbers(10, 20)).toEqual([1, null, 9, 10, 11, null, 20])
    expect(pageNumbers(17, 20)).toEqual([1, null, 16, 17, 18, 19, 20])
    expect(pageNumbers(20, 20)).toEqual([1, null, 16, 17, 18, 19, 20])
  })
})
