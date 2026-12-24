import { expect, test } from 'vitest'
import { countPortions, type Unit } from './unit'

const unit = (id: string, header_id: string | null, conversion: string): Unit => ({ id, value_param: id, description: null, header_id, conversion })
const gram = unit('gram', null, '1')
const kg = unit('kg', 'gram', '1000')
const liter = unit('liter', null, '1')

test('countPortions converts units and rounds down to whole portions', () => {
  expect(countPortions(1, kg, 150, gram)).toBe(6)
  expect(countPortions(0.3, kg, 0.1, kg)).toBe(3)
  expect(countPortions(0, kg, 150, gram)).toBe(0)
})

test('countPortions gives null when it cannot be worked out', () => {
  expect(countPortions(1, kg, 1, liter)).toBeNull()
  expect(countPortions(1, kg, 0, gram)).toBeNull()
  expect(countPortions(1, null, 1, gram)).toBeNull()
})
