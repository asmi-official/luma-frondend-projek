import type { DebitNoteDetail, PriceChoice, PriceClaim } from '../../api/debitNote'

type Item = PriceChoice['items'][number]
/** The right price per item, in the unit it was bought in. Null = nothing wrong with it */
export type RightPrices = Record<string, number | null>

const packSize = ({ pack_size }: Pick<Item, 'pack_size'>) => pack_size ?? 1

/** Starts with what was agreed, or with what a claim that is changed asked before */
export const startPrices = (items: Item[], note: Pick<DebitNoteDetail, 'items'> | null): RightPrices =>
  Object.fromEntries(
    items.map((item) => {
      const claimed = note?.items.find(({ purchase_order_item_id }) => purchase_order_item_id === item.item_id)
      if (note) return [item.item_id, claimed ? Math.round(claimed.agreed_price * packSize(item)) : null]
      return [item.item_id, item.agreed_price !== null && item.agreed_price < item.billed_price ? Math.round(item.agreed_price) : null]
    }),
  )

export const isAsAgreed = ({ agreed_price }: Pick<Item, 'agreed_price'>, price: number) => agreed_price !== null && Math.round(agreed_price) === price

/** A lower price, else there is nothing to claim */
export const isTooHigh = ({ billed_price }: Pick<Item, 'billed_price'>, price: number | null) => price !== null && price >= billed_price

export function differenceOf(item: Item, price: number | null) {
  if (price === null || isTooHigh(item, price)) return 0
  // The exact agreed price can have a fraction, as the server counts with
  const right = isAsAgreed(item, price) ? item.agreed_price! : price
  return Math.round((item.quantity / packSize(item)) * (item.billed_price - right))
}

export const claimedItems = (items: Item[], prices: RightPrices) => items.filter((item) => differenceOf(item, prices[item.item_id]) > 0)

/** Without an agreement the supplier has to see what the right price is based on */
export const needsProof = (items: Item[], prices: RightPrices) => claimedItems(items, prices).some((item) => !isAsAgreed(item, prices[item.item_id]!))

/** The price is left out when it is the agreed one, so the claim points at the agreement */
export const toPriceItems = (items: Item[], prices: RightPrices): PriceClaim['items'] =>
  claimedItems(items, prices).map((item) => ({ item_id: item.item_id, ...(!isAsAgreed(item, prices[item.item_id]!) && { price: prices[item.item_id]! }) }))
