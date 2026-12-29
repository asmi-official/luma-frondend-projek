import { expect, it } from 'vitest'
import { axisTicks } from './chartScale'

it('starts at zero for ordinary sales', () => {
  expect(axisTicks([0, 9_600_000])).toEqual([0, 2_500_000, 5_000_000, 7_500_000, 10_000_000])
  expect(axisTicks([0, 0])).toEqual([0, 1, 2, 3, 4])
})

it('goes below zero for a day with more refunds than sales, with a line at zero', () => {
  const ticks = axisTicks([3_000_000, -400_000])
  expect(ticks).toEqual([-1_000_000, 0, 1_000_000, 2_000_000, 3_000_000])
})
