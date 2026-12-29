import { expect, it } from 'vitest'
import { allArrived, lineProblem, splitArrival, toArrivalItems, type ExpectedGoods } from './arrival'

const bottles: ExpectedGoods = { id: 'botol', name: 'Botol', unit: 'pcs', note: '', rest: 300 }
const line = allArrived(bottles)

it('keeps waiting for what was refused', () => {
  expect(splitArrival(bottles, { ...line, rejected: 20 })).toEqual({ accepted: 280, over: 0, missing: 20, stocked: 280 })
})

it('takes more than was ordered into stock only as a bonus', () => {
  expect(splitArrival(bottles, { ...line, arrived: 320, extra: 'bonus' })).toMatchObject({ accepted: 300, over: 20, stocked: 320 })
  expect(splitArrival(bottles, { ...line, arrived: 320, extra: 'return' }).stocked).toBe(300)
  expect(splitArrival({ rest: 0.3 }, { ...line, arrived: 0.3 }).over).toBe(0)
})

it('asks for the reason and for the choice', () => {
  expect(lineProblem(bottles, line)).toBeNull()
  expect(lineProblem(bottles, { ...line, rejected: 20 })).toContain('Alasan')
  expect(lineProblem(bottles, { ...line, arrived: 320 })).toContain('dikembalikan atau bonus')
  expect(lineProblem(bottles, { ...line, arrived: 10, rejected: 20 })).toContain('lebih banyak')
})

it('sends only what was filled in', () => {
  expect(toArrivalItems([bottles], { botol: line })).toEqual([{ item_id: 'botol', quantity: 300 }])
  expect(toArrivalItems([bottles], { botol: { arrived: 330, rejected: 10, reason: ' retak ', extra: 'return' } })).toEqual([{ item_id: 'botol', quantity: 330, rejected: 10, reject_reason: 'retak', extra: 'return' }])
  expect(toArrivalItems([bottles], { botol: { ...line, arrived: 0 } })).toEqual([])
})
