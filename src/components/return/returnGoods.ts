import { lineName, type Pack } from '../../utils/pack'

/** Goods that can still be returned, with the price they were sold or bought for */
export type ReturnGoods = Pack & { item_id: string; name: string; unit: string; price: number; rest: number }

/** Per item id; nothing or 0 = not returned */
export type ReturnQuantities = Record<string, number>

export const valueOfGoods = (goods: Pick<ReturnGoods, 'item_id' | 'price'>[], quantities: ReturnQuantities) =>
  Math.round(goods.reduce((sum, { item_id, price }) => sum + (quantities[item_id] ?? 0) * price, 0))

export const toReturnItems = (quantities: ReturnQuantities) => Object.entries(quantities).flatMap(([item_id, quantity]) => (quantity > 0 ? [{ item_id, quantity }] : []))

export const toGoods = (items: (Pack & { item_id: string; product_name: string; unit: string; price: string; rest: number })[]): ReturnGoods[] =>
  items.map((item) => ({ ...item, name: lineName(item, items), price: Number(item.price) }))

/** The longest number in "BCA 7770001234 a.n. Rina", to paste into a banking app */
export const accountNumberOf = (account: string) =>
  (account.match(/\d[\d .-]*/g) ?? []).map((part) => part.replace(/\D/g, '')).reduce((longest, part) => (part.length > longest.length ? part : longest), '')
