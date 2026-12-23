import type { FlexParam } from '../api/flexParams'

/** 1 of this unit = `conversion` x its base unit (`header_id`; null when it is a base unit itself) */
export type Unit = Pick<FlexParam, 'id' | 'value_param' | 'description' | 'header_id'> & { conversion: string }

const baseUnitId = (unit: Unit) => unit.header_id ?? unit.id

/** gram and kg can be converted into each other, gram and liter cannot */
export const isSameUnitKind = (a: Unit, b: Unit) => baseUnitId(a) === baseUnitId(b)

export const convertQuantity = (quantity: number, from: Unit, to: Unit) =>
  from.id === to.id ? quantity : (quantity * Number(from.conversion)) / Number(to.conversion)
