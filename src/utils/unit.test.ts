import { expect, test } from 'vitest'
import { countPortions, toReadableQuantity, type Unit } from './unit'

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

test('toReadableQuantity shows less than 1 in the smallest unit of its kind', () => {
  const ounce = unit('ons', 'gram', '100')
  expect(toReadableQuantity(0.018, 'kg', [kg, ounce, gram, liter])).toEqual({ quantity: 18, unit: 'gram' })
  expect(toReadableQuantity(2, 'kg', [kg, gram])).toEqual({ quantity: 2, unit: 'kg' })
  expect(toReadableQuantity(0.5, 'liter', [liter, gram])).toEqual({ quantity: 0.5, unit: 'liter' })
  expect(toReadableQuantity(0.5, 'sak', [])).toEqual({ quantity: 0.5, unit: 'sak' })
})
