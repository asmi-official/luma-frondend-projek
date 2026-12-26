import { describe, expect, it } from 'vitest'
import { formatQuantity, parseQuantity, toQuantityText } from './quantity'
import { convertQuantity, isSameUnitKind, type Unit } from './unit'

describe('quantity', () => {
  it('reads commas and dots the way they were meant', () => {
    expect(parseQuantity('0,15')).toBe(0.15)
    expect(parseQuantity('0.150')).toBe(0.15)
    expect(parseQuantity('2.5')).toBe(2.5)
    expect(parseQuantity('1.500')).toBe(1500)
    expect(parseQuantity('1.500,25')).toBe(1500.25)
    expect(parseQuantity('')).toBeNaN()
    expect(parseQuantity('1,2,3')).toBeNaN()
  })

  it('fills an input with text that reads back the same', () => {
    for (const value of [0.125, 2.5, 1500, 1234.567]) expect(parseQuantity(toQuantityText(value))).toBe(value)
    expect(formatQuantity(1500.25)).toBe('1.500,25')
  })
})

describe('units', () => {
  const kg = { id: 'kg', header_id: null, conversion: '1.00000000' } as Unit
  const gram = { id: 'gram', header_id: 'kg', conversion: '0.00100000' } as Unit
  const liter = { id: 'liter', header_id: null, conversion: '1.00000000' } as Unit

  it('converts within a kind', () => {
    expect(convertQuantity(150, gram, kg)).toBe(0.15)
    expect(convertQuantity(2, kg, gram)).toBe(2000)
    expect(isSameUnitKind(gram, kg)).toBe(true)
    expect(isSameUnitKind(gram, liter)).toBe(false)
  })
})
