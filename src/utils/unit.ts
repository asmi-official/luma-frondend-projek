import type { FlexParam } from '../api/flexParams'

/** 1 of this unit = `conversion` x its base unit (`header_id`; null when it is a base unit itself) */
export type Unit = Pick<FlexParam, 'id' | 'value_param' | 'description' | 'header_id'> & { conversion: string }

const baseUnitId = (unit: Unit) => unit.header_id ?? unit.id

/** gram and kg can be converted into each other, gram and liter cannot */
export const isSameUnitKind = (a: Unit, b: Unit) => baseUnitId(a) === baseUnitId(b)

export const convertQuantity = (quantity: number, from: Unit, to: Unit) =>
  from.id === to.id ? quantity : (quantity * Number(from.conversion)) / Number(to.conversion)

/** How many whole portions fit in the stock; null when it cannot be worked out */
export function countPortions(stock: number, stockUnit: Unit | null | undefined, portion: number, portionUnit: Unit | null | undefined) {
  if (!stockUnit || !portionUnit || !(portion > 0) || !(stock >= 0) || !isSameUnitKind(portionUnit, stockUnit)) return null
  return Math.floor(Number((stock / convertQuantity(portion, portionUnit, stockUnit)).toFixed(6)))
}

/** 0.018 kg reads better as 18 gram: less than 1 is shown in the smallest unit of its kind. Takes the name of the unit, because that is what the API sends with a quantity */
export function toReadableQuantity(quantity: number, unitName: string, units: Unit[]) {
  const unit = units.find(({ value_param }) => value_param === unitName)
  if (!unit || quantity >= 1) return { quantity, unit: unitName }
  const smallest = units.filter((other) => isSameUnitKind(other, unit)).reduce((a, b) => (Number(b.conversion) < Number(a.conversion) ? b : a))
  return { quantity: Number(convertQuantity(quantity, unit, smallest).toFixed(6)), unit: smallest.value_param }
}
