import type { AgreedPrice } from '../../api/supplierAgreement'
import type { OrderLine } from './purchaseOrderForm'

/** In the unit the line is bought in; agreed prices are per small unit */
export const agreedLinePrice = ({ pack, is_packed }: Pick<OrderLine, 'pack' | 'is_packed'>, { price }: Pick<AgreedPrice, 'price'>) => Math.round(price * (is_packed && pack?.size ? pack.size : 1))

/** Inventory takes names that differ only in capitals as one material. Another unit is another price */
export const findAgreed = (prices: AgreedPrice[], { name, unit }: Pick<OrderLine, 'name' | 'unit'>) => prices.find((agreed) => agreed.name.toLowerCase() === name.toLowerCase() && agreed.unit === unit)

/** The agreed price replaces the last one that was paid */
export function withAgreedPrice(line: OrderLine, prices: AgreedPrice[]): OrderLine {
  const agreed = findAgreed(prices, line)
  return agreed ? { ...line, price: agreedLinePrice(line, agreed) } : line
}
