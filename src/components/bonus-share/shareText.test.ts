import { expect, it } from 'vitest'
import type { BonusShare } from '../../api/bonusShare'
import { describeParts, groupShares, sumAmounts } from './shareText'

const share = (part: Partial<BonusShare>): BonusShare => ({
  id: '1', name: null, unit: null, quantity: null, amount: null, customer_name: 'Toko Melati', customer_phone: '0812', sales_order: null, shared_by: 'Baus', created_at: '2027-01-01', ...part,
})
const bottles = share({ id: 'a', name: 'Botol 30 ml', unit: 'pcs', quantity: 10 })
const money = share({ id: 'b', amount: 50_000 })

it('describes goods and money together', () => {
  expect(describeParts([bottles, money])).toBe('10 pcs Botol 30 ml dan potongan Rp 50.000')
  expect(sumAmounts([bottles, money])).toBe(50_000)
})

it('keeps what waits for an order apart from what an order already has', () => {
  const order = { id: 'so', so_no: 'SO/1', status: 'confirmed' as const }
  const groups = groupShares([{ ...bottles, sales_order: order }, { ...money, sales_order: order }, share({ id: 'c', amount: 1000 })])
  expect(groups.map(({ sales_order, parts }) => [sales_order?.so_no, parts.length])).toEqual([['SO/1', 2], [undefined, 1]])
})
